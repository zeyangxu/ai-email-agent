import { google } from "googleapis";
import { GmailAuth } from "./auth.js";
import { logger } from "../agent/logger.js";

/**
 * GmailClient provides a high-level interface to Gmail API.
 * Handles common operations like listing, reading, and creating emails.
 */
export class GmailClient {
  private gmail: any;
  private userId = "me";

  private constructor(auth: any) {
    this.gmail = google.gmail({ version: "v1", auth });
  }

  /**
   * Creates and initializes a new GmailClient instance.
   * Handles authentication automatically.
   * @returns A new authenticated GmailClient
   * @throws Error if authentication fails
   */
  static async create(): Promise<GmailClient> {
    const auth = new GmailAuth();
    const authClient = await auth.getAuthClient();
    return new GmailClient(authClient);
  }

  /**
   * Lists messages matching the query.
   * Returns message metadata including headers.
   * @param query - Gmail search query (optional)
   * @param maxResults - Maximum number of results (default: 10)
   * @returns Array of message objects with metadata
   */
  async listMessages(query?: string, maxResults: number = 10): Promise<any[]> {
    try {
      const response = await this.gmail.users.messages.list({
        userId: this.userId,
        q: query,
        maxResults,
      });

      const messages = response.data.messages || [];

      if (messages.length === 0) {
        return [];
      }

      // Fetch full metadata for each message
      const fullMessages = await Promise.all(
        messages.map(async (msg: any) => {
          const fullMsg = await this.gmail.users.messages.get({
            userId: this.userId,
            id: msg.id,
            format: "metadata",
            metadataHeaders: ["From", "To", "Subject", "Date"],
          });
          return fullMsg.data;
        })
      );

      return fullMessages;
    } catch (error: any) {
      logger.error(`Failed to list messages: ${error.message}`);
      throw error;
    }
  }

  /**
   * Gets the full content of a message by ID.
   * @param messageId - The message ID to retrieve
   * @returns Complete message object with headers and body
   */
  async getMessage(messageId: string): Promise<any> {
    try {
      const response = await this.gmail.users.messages.get({
        userId: this.userId,
        id: messageId,
        format: "full",
      });

      return response.data;
    } catch (error: any) {
      logger.error(`Failed to get message ${messageId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Creates a draft email.
   * @param message - The message object to create as a draft
   * @returns Draft object with draft ID
   */
  async createDraft(message: any): Promise<any> {
    try {
      const response = await this.gmail.users.drafts.create({
        userId: this.userId,
        requestBody: {
          message,
        },
      });

      return response.data;
    } catch (error: any) {
      logger.error(`Failed to create draft: ${error.message}`);
      throw error;
    }
  }

  /**
   * Gets a draft email by ID.
   * @param draftId - The draft ID to retrieve
   * @returns Draft object with message content
   */
  async getDraft(draftId: string): Promise<any> {
    try {
      const response = await this.gmail.users.drafts.get({
        userId: this.userId,
        id: draftId,
        format: "full",
      });

      return response.data;
    } catch (error: any) {
      logger.error(`Failed to get draft ${draftId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Sends an email message directly (not used in this app - we create drafts instead).
   * @param message - The message object to send
   * @returns Sent message object
   */
  async sendMessage(message: any): Promise<any> {
    try {
      const response = await this.gmail.users.messages.send({
        userId: this.userId,
        requestBody: message,
      });

      return response.data;
    } catch (error: any) {
      logger.error(`Failed to send message: ${error.message}`);
      throw error;
    }
  }

  /**
   * Extracts a header value from message headers.
   * @param headers - Array of header objects
   * @param name - Header name to find (case-insensitive)
   * @returns Header value or empty string if not found
   */
  getHeader(headers: any[], name: string): string {
    const header = headers.find(
      (h: any) => h.name.toLowerCase() === name.toLowerCase()
    );
    return header ? header.value : "";
  }

  /**
   * Decodes the body content from a message.
   * Handles both simple and multipart messages, preferring plain text.
   * @param message - The message object with payload
   * @returns Decoded body text
   */
  decodeBody(message: any): string {
    let body = "";

    if (message.payload.parts) {
      // Multi-part message
      const textPart = message.payload.parts.find(
        (part: any) => part.mimeType === "text/plain"
      );

      if (textPart && textPart.body.data) {
        body = Buffer.from(textPart.body.data, "base64").toString("utf-8");
      } else {
        // Try HTML if plain text not available
        const htmlPart = message.payload.parts.find(
          (part: any) => part.mimeType === "text/html"
        );
        if (htmlPart && htmlPart.body.data) {
          body = Buffer.from(htmlPart.body.data, "base64").toString("utf-8");
        }
      }
    } else if (message.payload.body.data) {
      // Simple message
      body = Buffer.from(message.payload.body.data, "base64").toString("utf-8");
    }

    return body;
  }

  /**
   * Creates a properly formatted email in RFC 2822 format.
   * Encodes the email as base64url for Gmail API.
   * @param to - Recipient email address
   * @param subject - Email subject
   * @param body - Email body (plain text)
   * @param _threadId - Thread ID (unused, kept for signature compatibility)
   * @param inReplyTo - Message-ID of the email being replied to
   * @param references - References header from original email
   * @returns Base64url-encoded email string
   */
  createEmail(
    to: string,
    subject: string,
    body: string,
    _threadId?: string,
    inReplyTo?: string,
    references?: string
  ): string {
    const headers = [
      `To: ${to}`,
      `Subject: ${subject}`,
      "Content-Type: text/plain; charset=utf-8",
    ];

    if (inReplyTo) {
      headers.push(`In-Reply-To: ${inReplyTo}`);
    }

    if (references) {
      headers.push(`References: ${references}`);
    }

    const email = headers.join("\r\n") + "\r\n\r\n" + body;

    return Buffer.from(email)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }
}

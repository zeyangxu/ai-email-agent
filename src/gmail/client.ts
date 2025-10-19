import { google } from "googleapis";
import { GmailAuth } from "./auth.js";
import { logger } from "../agent/logger.js";

export class GmailClient {
  private gmail: any;
  private userId = "me";

  private constructor(auth: any) {
    this.gmail = google.gmail({ version: "v1", auth });
  }

  static async create(): Promise<GmailClient> {
    const auth = new GmailAuth();
    const authClient = await auth.getAuthClient();
    return new GmailClient(authClient);
  }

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

  getHeader(headers: any[], name: string): string {
    const header = headers.find(
      (h: any) => h.name.toLowerCase() === name.toLowerCase()
    );
    return header ? header.value : "";
  }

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

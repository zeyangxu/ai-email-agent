/**
 * Get email tool for retrieving full email content by message ID.
 */
import { GmailClient } from "../../gmail/client.js";
import { Tool, EmailDetails } from "../../types.js";
import { logToolCall, logToolResult, logError } from "../../agent/logger.js";

interface GetEmailParams {
  messageId: string;
}

/**
 * Retrieves the full content of an email by its message ID.
 * Returns complete email details including headers, body, and threading info.
 * @param params - Parameters containing the message ID
 * @returns Complete email details
 */
async function getEmailById(params: GetEmailParams): Promise<EmailDetails> {
  logToolCall("get_email_by_id", params);

  try {
    const client = await GmailClient.create();
    const message = await client.getMessage(params.messageId);

    const headers = message.payload.headers;
    const body = client.decodeBody(message);

    const messageId = client.getHeader(headers, "Message-ID");
    const references = client.getHeader(headers, "References");

    const emailDetails: EmailDetails = {
      id: message.id,
      threadId: message.threadId,
      subject: client.getHeader(headers, "Subject") || "(No subject)",
      from: client.getHeader(headers, "From"),
      to: client.getHeader(headers, "To"),
      date: client.getHeader(headers, "Date"),
      body: body,
      messageId: messageId,
      references: references,
    };

    logToolResult("get_email_by_id", {
      id: message.id,
      subject: emailDetails.subject,
    });
    return emailDetails;
  } catch (error: any) {
    logError("get_email_by_id", { error: error.message });
    throw new Error(`Failed to get email: ${error.message}`);
  }
}

export const getEmailTool: Tool = {
  name: "get_email_by_id",
  description:
    "Get the full content of an email by its message ID. Returns the complete email including subject, sender, recipient, date, body, and threading information.",
  parameters: {
    type: "object",
    properties: {
      messageId: {
        type: "string",
        description: "The unique message ID of the email to retrieve",
      },
    },
    required: ["messageId"],
  },
  execute: getEmailById,
};

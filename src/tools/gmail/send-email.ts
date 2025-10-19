/**
 * Send email tool for creating draft emails (new or replies).
 * IMPORTANT: Creates drafts for user review, does not auto-send.
 */
import { GmailClient } from "../../gmail/client.js";
import { Tool, DraftResult } from "../../types.js";
import { logToolCall, logToolResult, logError } from "../../agent/logger.js";

interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
  threadId?: string;
  inReplyTo?: string;
  references?: string;
}

/**
 * Creates a draft email (new or reply).
 * This creates a DRAFT for user review and does NOT send automatically.
 * Handles email threading for replies.
 * @param params - Email parameters including recipient, subject, body, and optional threading info
 * @returns Draft result with draft ID and preview URL
 */
async function sendEmail(params: SendEmailParams): Promise<DraftResult> {
  logToolCall("send_email", {
    to: params.to,
    subject: params.subject,
    isReply: !!params.threadId,
  });

  try {
    const client = await GmailClient.create();

    // Create the email message
    const rawEmail = client.createEmail(
      params.to,
      params.subject,
      params.body,
      params.threadId,
      params.inReplyTo,
      params.references
    );

    const message: any = {
      raw: rawEmail,
    };

    if (params.threadId) {
      message.threadId = params.threadId;
    }

    // Create draft instead of sending directly (for user review)
    const draft = await client.createDraft(message);

    const result: DraftResult = {
      draftId: draft.id,
      messageId: draft.message.id,
      threadId: draft.message.threadId,
      previewUrl: `https://mail.google.com/mail/u/0/#drafts?compose=${draft.id}`,
    };

    logToolResult("send_email", {
      draftId: result.draftId,
      previewUrl: result.previewUrl,
    });

    // Fetch the draft to display its content
    const draftDetails = await client.getDraft(draft.id);
    const headers = draftDetails.message.payload.headers;
    const draftBody = client.decodeBody(draftDetails.message);

    console.log(`\n${"=".repeat(60)}`);
    console.log(`✅ Draft Email Created Successfully!`);
    console.log(`${"=".repeat(60)}\n`);
    console.log(`📧 Draft ID: ${result.draftId}`);
    console.log(`🔗 Preview URL: ${result.previewUrl}\n`);
    console.log(`${"─".repeat(60)}`);
    console.log(`To: ${client.getHeader(headers, "To")}`);
    console.log(`Subject: ${client.getHeader(headers, "Subject")}`);
    console.log(`${"─".repeat(60)}\n`);
    console.log(`Body:`);
    console.log(draftBody);
    console.log(`\n${"=".repeat(60)}\n`);

    return result;
  } catch (error: any) {
    logError("send_email", { error: error.message });
    throw new Error(`Failed to create email draft: ${error.message}`);
  }
}

export const sendEmailTool: Tool = {
  name: "send_email",
  description:
    "Create a draft email (new or reply). IMPORTANT: This creates a DRAFT for user review, it does NOT send automatically. For replies, include threadId, inReplyTo (Message-ID), and references from the original email.",
  parameters: {
    type: "object",
    properties: {
      to: {
        type: "string",
        description: "Email address of the recipient",
      },
      subject: {
        type: "string",
        description: "Email subject line",
      },
      body: {
        type: "string",
        description: "Email body content (plain text)",
      },
      threadId: {
        type: "string",
        description:
          "Thread ID for replies (optional, only for replying to existing emails)",
      },
      inReplyTo: {
        type: "string",
        description:
          "Message-ID header from the original email (optional, for proper threading)",
      },
      references: {
        type: "string",
        description:
          "References header from the original email (optional, for proper threading)",
      },
    },
    required: ["to", "subject", "body"],
  },
  execute: sendEmail,
};

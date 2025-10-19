/**
 * Search email tool for finding emails in Gmail using search queries.
 */
import { GmailClient } from "../../gmail/client.js";
import { Tool, EmailSearchResult } from "../../types.js";
import { logToolCall, logToolResult, logError } from "../../agent/logger.js";

interface SearchEmailParams {
  query?: string;
  maxResults?: number;
  after?: string;
  before?: string;
}

/**
 * Searches for emails in Gmail using query syntax.
 * Supports Gmail search operators and date filtering.
 * @param params - Search parameters including query, date filters, and max results
 * @returns Array of email search results with metadata
 */
async function searchEmail(
  params: SearchEmailParams
): Promise<EmailSearchResult[]> {
  logToolCall("search_email", params);

  try {
    const client = await GmailClient.create();

    // Build Gmail query
    let queryParts: string[] = [];

    if (params.query) {
      queryParts.push(params.query);
    }

    if (params.after) {
      queryParts.push(`after:${params.after}`);
    }

    if (params.before) {
      queryParts.push(`before:${params.before}`);
    }

    const gmailQuery = queryParts.join(" ");
    const maxResults = params.maxResults || 10;

    const messages = await client.listMessages(
      gmailQuery || undefined,
      maxResults
    );

    const results: EmailSearchResult[] = messages.map((msg: any) => {
      const headers = msg.payload.headers;

      return {
        id: msg.id,
        threadId: msg.threadId,
        subject: client.getHeader(headers, "Subject") || "(No subject)",
        from: client.getHeader(headers, "From"),
        date: client.getHeader(headers, "Date"),
        snippet: msg.snippet || "",
      };
    });

    logToolResult("search_email", { count: results.length });
    return results;
  } catch (error: any) {
    logError("search_email", { error: error.message });
    throw new Error(`Failed to search emails: ${error.message}`);
  }
}

export const searchEmailTool: Tool = {
  name: "search_email",
  description:
    'Search for emails in Gmail using keywords and filters. Supports Gmail search operators like "from:", "to:", "subject:", etc. Can filter by date using after and before parameters in YYYY/MM/DD format.',
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description:
          'Search query using Gmail search syntax (e.g., "from:john@example.com subject:meeting")',
      },
      maxResults: {
        type: "number",
        description: "Maximum number of results to return (default: 10)",
      },
      after: {
        type: "string",
        description: "Find emails after this date in YYYY/MM/DD format",
      },
      before: {
        type: "string",
        description: "Find emails before this date in YYYY/MM/DD format",
      },
    },
  },
  execute: searchEmail,
};

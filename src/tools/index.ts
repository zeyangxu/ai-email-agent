/**
 * Tool registry for Gmail tools.
 * Provides utilities for managing and formatting tools.
 */
import { Tool } from "../types.js";
import { searchEmailTool } from "./gmail/search-email.js";
import { getEmailTool } from "./gmail/get-email.js";
import { sendEmailTool } from "./gmail/send-email.js";

/**
 * Array of all available Gmail tools.
 */
export const gmailTools: Tool[] = [
  searchEmailTool,
  getEmailTool,
  sendEmailTool,
];

/**
 * Finds a tool by name in the provided tool array.
 * @param name - The name of the tool to find
 * @param tools - Array of tools to search
 * @returns The tool if found, undefined otherwise
 */
export function getToolByName(name: string, tools: Tool[]): Tool | undefined {
  return tools.find((tool) => tool.name === name);
}

/**
 * Formats tools into a human-readable string for prompts.
 * @param tools - Array of tools to format
 * @returns Formatted string with tool descriptions and parameters
 */
export function formatToolsForPrompt(tools: Tool[]): string {
  return tools
    .map((tool) => {
      const params = JSON.stringify(tool.parameters, null, 2);
      return `${tool.name}: ${tool.description}\nParameters: ${params}`;
    })
    .join("\n\n");
}

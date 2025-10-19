import { Tool } from "../types.js";
import { searchEmailTool } from "./gmail/search-email.js";
import { getEmailTool } from "./gmail/get-email.js";
import { sendEmailTool } from "./gmail/send-email.js";

export const gmailTools: Tool[] = [
  searchEmailTool,
  getEmailTool,
  sendEmailTool,
];

export function getToolByName(name: string, tools: Tool[]): Tool | undefined {
  return tools.find((tool) => tool.name === name);
}

export function formatToolsForPrompt(tools: Tool[]): string {
  return tools
    .map((tool) => {
      const params = JSON.stringify(tool.parameters, null, 2);
      return `${tool.name}: ${tool.description}\nParameters: ${params}`;
    })
    .join("\n\n");
}

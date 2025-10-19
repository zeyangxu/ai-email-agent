import { Tool } from "../types.js";
import { MCPClientManager, MCPTool } from "./client.js";
import { logToolCall, logToolResult, logError } from "../agent/logger.js";

export function adaptMCPToolToAgentTool(
  mcpTool: MCPTool,
  mcpManager: MCPClientManager
): Tool {
  return {
    name: mcpTool.name,
    description: mcpTool.description,
    parameters: mcpTool.inputSchema || {
      type: "object",
      properties: {},
    },
    execute: async (params: any) => {
      logToolCall(mcpTool.name, params);

      try {
        const result = await mcpManager.callTool(mcpTool.name, params);
        logToolResult(mcpTool.name, result);
        return result;
      } catch (error: any) {
        logError(mcpTool.name, { error: error.message });
        throw error;
      }
    },
  };
}

export function adaptAllMCPTools(mcpManager: MCPClientManager): Tool[] {
  const mcpTools = mcpManager.getAllTools();
  return mcpTools.map((tool) => adaptMCPToolToAgentTool(tool, mcpManager));
}

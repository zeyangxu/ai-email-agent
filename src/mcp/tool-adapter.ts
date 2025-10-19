/**
 * Tool adapter module for converting MCP tools to agent-compatible tools.
 */
import { Tool } from "../types.js";
import { MCPClientManager, MCPTool } from "./client.js";
import { logToolCall, logToolResult, logError } from "../agent/logger.js";

/**
 * Adapts an MCP tool to the agent's Tool interface.
 * Creates a wrapper that handles MCP communication.
 * @param mcpTool - The MCP tool to adapt
 * @param mcpManager - The MCP client manager for executing the tool
 * @returns An agent-compatible Tool object
 */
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

/**
 * Adapts all tools from an MCP client manager.
 * Convenience function for bulk adaptation.
 * @param mcpManager - The MCP client manager containing the tools
 * @returns Array of agent-compatible Tool objects
 */
export function adaptAllMCPTools(mcpManager: MCPClientManager): Tool[] {
  const mcpTools = mcpManager.getAllTools();
  return mcpTools.map((tool) => adaptMCPToolToAgentTool(tool, mcpManager));
}

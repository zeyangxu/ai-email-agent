import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { MCPServerConfig } from "../types.js";
import { logger } from "../agent/logger.js";

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: any;
  serverName: string;
}

/**
 * MCPClientManager handles connections to MCP (Model Context Protocol) servers.
 * Discovers and manages tools from external MCP servers.
 */
export class MCPClientManager {
  private clients: Map<string, Client> = new Map();
  private transports: Map<string, StdioClientTransport> = new Map();
  private tools: Map<string, MCPTool> = new Map();

  /**
   * Connects to an MCP server and discovers its tools.
   * @param serverName - Unique name for this server
   * @param config - Server configuration (command, args, env)
   * @throws Error if connection fails
   */
  async connectServer(
    serverName: string,
    config: MCPServerConfig
  ): Promise<void> {
    try {
      logger.info(`Connecting to MCP server: ${serverName}`);

      const transport = new StdioClientTransport({
        command: config.command,
        args: config.args,
        env: config.env,
      });

      const client = new Client(
        {
          name: "ai-email-agent",
          version: "1.0.0",
        },
        {
          capabilities: {},
        }
      );

      await client.connect(transport);

      this.clients.set(serverName, client);
      this.transports.set(serverName, transport);

      // Discover tools from this server
      await this.discoverTools(serverName, client);

      logger.info(`Connected to MCP server: ${serverName}`);
    } catch (error: any) {
      logger.error(
        `Failed to connect to MCP server ${serverName}: ${error.message}`
      );
      throw error;
    }
  }

  private async discoverTools(
    serverName: string,
    client: Client
  ): Promise<void> {
    try {
      const response = await client.listTools();

      if (response.tools) {
        for (const tool of response.tools) {
          const mcpTool: MCPTool = {
            name: `${serverName}__${tool.name}`,
            description: tool.description || "",
            inputSchema: tool.inputSchema,
            serverName,
          };

          this.tools.set(mcpTool.name, mcpTool);
          logger.info(`Discovered MCP tool: ${mcpTool.name}`);
        }
      }
    } catch (error: any) {
      logger.error(
        `Failed to discover tools from ${serverName}: ${error.message}`
      );
    }
  }

  /**
   * Calls a tool on an MCP server.
   * @param toolName - The full tool name (including server prefix)
   * @param args - Arguments to pass to the tool
   * @returns Result from the tool execution
   * @throws Error if tool or server not found, or execution fails
   */
  async callTool(toolName: string, args: any): Promise<any> {
    const tool = this.tools.get(toolName);

    if (!tool) {
      throw new Error(`MCP tool not found: ${toolName}`);
    }

    const client = this.clients.get(tool.serverName);

    if (!client) {
      throw new Error(`MCP server not connected: ${tool.serverName}`);
    }

    try {
      // Extract the actual tool name (without server prefix)
      const actualToolName = toolName.replace(`${tool.serverName}__`, "");

      const response = await client.callTool({
        name: actualToolName,
        arguments: args,
      });

      return response;
    } catch (error: any) {
      logger.error(`Failed to call MCP tool ${toolName}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Gets all discovered tools from all connected servers.
   * @returns Array of all MCP tools
   */
  getAllTools(): MCPTool[] {
    return Array.from(this.tools.values());
  }

  /**
   * Disconnects from all MCP servers and cleans up resources.
   */
  async disconnectAll(): Promise<void> {
    for (const [serverName, client] of this.clients) {
      try {
        await client.close();
        logger.info(`Disconnected from MCP server: ${serverName}`);
      } catch (error: any) {
        logger.error(
          `Failed to disconnect from ${serverName}: ${error.message}`
        );
      }
    }

    this.clients.clear();
    this.transports.clear();
    this.tools.clear();
  }
}

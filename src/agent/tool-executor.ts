import { Tool } from "../types.js";
import { logToolCall, logError } from "./logger.js";

/**
 * ToolExecutor manages and executes tools available to the agent.
 * Maintains a registry of tools and handles their execution.
 */
export class ToolExecutor {
  private tools: Map<string, Tool>;

  /**
   * Creates a new ToolExecutor with the provided tools.
   * @param tools - Initial array of tools to register
   */
  constructor(tools: Tool[]) {
    this.tools = new Map();
    tools.forEach((tool) => {
      this.tools.set(tool.name, tool);
    });
  }

  /**
   * Adds a single tool to the registry.
   * @param tool - The tool to add
   */
  addTool(tool: Tool): void {
    this.tools.set(tool.name, tool);
  }

  /**
   * Adds multiple tools to the registry.
   * @param tools - Array of tools to add
   */
  addTools(tools: Tool[]): void {
    tools.forEach((tool) => this.addTool(tool));
  }

  /**
   * Retrieves a tool by name.
   * @param name - The name of the tool to retrieve
   * @returns The tool if found, undefined otherwise
   */
  getTool(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  /**
   * Gets all registered tools.
   * @returns Array of all tools in the registry
   */
  getAllTools(): Tool[] {
    return Array.from(this.tools.values());
  }

  /**
   * Executes a tool with the provided parameters.
   * @param toolName - The name of the tool to execute
   * @param params - Parameters to pass to the tool
   * @returns The result from the tool execution
   * @throws Error if tool not found or execution fails
   */
  async execute(toolName: string, params: any): Promise<any> {
    const tool = this.tools.get(toolName);

    if (!tool) {
      const error = `Tool '${toolName}' not found. Available tools: ${Array.from(
        this.tools.keys()
      ).join(", ")}`;
      logError("tool_execution", { toolName, error });
      throw new Error(error);
    }

    try {
      logToolCall(toolName, params);
      const result = await tool.execute(params);
      return result;
    } catch (error: any) {
      logError("tool_execution", { toolName, error: error.message });
      throw error;
    }
  }

  /**
   * Generates a human-readable description of all tools.
   * Used for building the system prompt.
   * @returns Formatted string describing all tools and their parameters
   */
  getToolsDescription(): string {
    const tools = this.getAllTools();
    return tools
      .map((tool) => {
        const required = tool.parameters.required || [];
        const properties = tool.parameters.properties || {};

        const paramsDesc = Object.entries(properties)
          .map(([key, value]: [string, any]) => {
            const isRequired = required.includes(key);
            const requiredMark = isRequired ? " (required)" : " (optional)";
            return `  - ${key}${requiredMark}: ${
              value.description || value.type
            }`;
          })
          .join("\n");

        return `${tool.name}:\n  Description: ${tool.description}\n  Parameters:\n${paramsDesc}`;
      })
      .join("\n\n");
  }
}

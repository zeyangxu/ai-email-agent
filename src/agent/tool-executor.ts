import { Tool } from "../types.js";
import { logToolCall, logError } from "./logger.js";

export class ToolExecutor {
  private tools: Map<string, Tool>;

  constructor(tools: Tool[]) {
    this.tools = new Map();
    tools.forEach((tool) => {
      this.tools.set(tool.name, tool);
    });
  }

  addTool(tool: Tool): void {
    this.tools.set(tool.name, tool);
  }

  addTools(tools: Tool[]): void {
    tools.forEach((tool) => this.addTool(tool));
  }

  getTool(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  getAllTools(): Tool[] {
    return Array.from(this.tools.values());
  }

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

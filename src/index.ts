#!/usr/bin/env node

import { Command } from "commander";
import dotenv from "dotenv";
import fs from "fs/promises";
import { GmailAuth } from "./gmail/auth.js";
import { ReActAgent } from "./agent/react-agent.js";
import { ToolExecutor } from "./agent/tool-executor.js";
import { gmailTools } from "./tools/index.js";
import { MCPClientManager } from "./mcp/client.js";
import { adaptAllMCPTools } from "./mcp/tool-adapter.js";
import { MCPConfig } from "./types.js";
import { logger } from "./agent/logger.js";

// Load environment variables
dotenv.config();

const program = new Command();

program
  .name("ai-email-agent")
  .description("AI email agent using ReAct framework with Gmail API")
  .version("1.0.0");

// Auth command
program
  .command("auth")
  .description("Authenticate with Gmail using OAuth2")
  .action(async () => {
    try {
      console.log("Starting Gmail authentication...\n");
      const auth = new GmailAuth();
      await auth.authenticate();
      console.log("\n✅ Authentication successful! You can now use the agent.");
    } catch (error: any) {
      console.error(`\n❌ Authentication failed: ${error.message}`);
      process.exit(1);
    }
  });

// Run command
program
  .command("run")
  .description("Run the AI agent with an instruction")
  .argument("<instruction>", "Instruction for the agent")
  .option("--no-mcp", "Disable MCP tools")
  .action(async (instruction: string, options: { mcp: boolean }) => {
    try {
      // Validate environment variables
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error("OPENAI_API_KEY not set in environment variables");
      }

      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

      console.log("🤖 AI Email Agent Starting...\n");
      console.log(`Instruction: ${instruction}\n`);

      // Initialize tool executor with Gmail tools
      const toolExecutor = new ToolExecutor(gmailTools);

      // Load and connect to MCP servers if enabled
      let mcpManager: MCPClientManager | null = null;
      if (options.mcp) {
        try {
          const configData = await fs.readFile("mcp-config.json", "utf-8");
          const config: MCPConfig = JSON.parse(configData);

          if (Object.keys(config.mcpServers).length > 0) {
            console.log("📡 Connecting to MCP servers...\n");
            mcpManager = new MCPClientManager();

            for (const [serverName, serverConfig] of Object.entries(
              config.mcpServers
            )) {
              try {
                await mcpManager.connectServer(serverName, serverConfig);
                console.log(`  ✓ Connected to ${serverName}`);
              } catch (error: any) {
                console.warn(
                  `  ⚠ Failed to connect to ${serverName}: ${error.message}`
                );
              }
            }

            // Add MCP tools to executor
            const mcpTools = adaptAllMCPTools(mcpManager);
            if (mcpTools.length > 0) {
              toolExecutor.addTools(mcpTools);
              console.log(`\n  Added ${mcpTools.length} MCP tool(s)\n`);
            }
          }
        } catch (error: any) {
          if (error.code !== "ENOENT") {
            console.warn(`⚠ Could not load MCP config: ${error.message}\n`);
          }
        }
      }

      // Create and run agent
      const agent = new ReActAgent(toolExecutor, apiKey, model);

      console.log("🔍 Agent is working...\n");
      console.log("═══════════════════════════════════════════════════════\n");

      const result = await agent.run(instruction);

      console.log("\n═══════════════════════════════════════════════════════");
      console.log("\n📋 Final Answer:\n");
      console.log(result);
      console.log("\n");

      // Cleanup
      if (mcpManager) {
        await mcpManager.disconnectAll();
      }

      process.exit(0);
    } catch (error: any) {
      console.error(`\n❌ Error: ${error.message}`);
      logger.error(`Agent execution failed: ${error.message}`);
      process.exit(1);
    }
  });

// Config command
program
  .command("config")
  .description("Display MCP configuration info")
  .action(async () => {
    try {
      const configData = await fs.readFile("mcp-config.json", "utf-8");
      const config: MCPConfig = JSON.parse(configData);

      console.log("📋 MCP Configuration:\n");

      if (Object.keys(config.mcpServers).length === 0) {
        console.log("  No MCP servers configured.");
        console.log("\n  To add a server, edit mcp-config.json:");
        console.log("  {");
        console.log('    "mcpServers": {');
        console.log('      "example-server": {');
        console.log('        "command": "node",');
        console.log('        "args": ["path/to/server.js"]');
        console.log("      }");
        console.log("    }");
        console.log("  }\n");
      } else {
        for (const [serverName, serverConfig] of Object.entries(
          config.mcpServers
        )) {
          console.log(`  ${serverName}:`);
          console.log(`    Command: ${serverConfig.command}`);
          console.log(`    Args: ${serverConfig.args.join(" ")}`);
          if (serverConfig.env) {
            console.log(`    Env: ${Object.keys(serverConfig.env).join(", ")}`);
          }
          console.log("");
        }
      }
    } catch (error: any) {
      if (error.code === "ENOENT") {
        console.error("❌ mcp-config.json not found");
      } else {
        console.error(`❌ Error reading config: ${error.message}`);
      }
      process.exit(1);
    }
  });

// Parse arguments
program.parse();

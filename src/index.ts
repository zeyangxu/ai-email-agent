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

// Chat command (interactive mode)
program
  .command("chat")
  .description("Start an interactive chat session with the AI agent")
  .option("--no-mcp", "Disable MCP tools")
  .action(async (options: { mcp: boolean }) => {
    try {
      // Validate environment variables
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error("OPENAI_API_KEY not set in environment variables");
      }

      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

      console.log("🤖 AI Email Agent - Interactive Chat Mode\n");
      console.log("Type your instructions and press Enter.");
      console.log('Type "exit", "quit", or press Ctrl+C to end the session.\n');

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

      // Create agent
      const agent = new ReActAgent(toolExecutor, apiKey, model);
      let conversationHistory: any[] = [];

      // Interactive chat loop
      const readline = await import("readline");
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: "\n👤 You: ",
      });

      console.log("═══════════════════════════════════════════════════════\n");
      rl.prompt();

      rl.on("line", async (line: string) => {
        const instruction = line.trim();

        if (
          instruction.toLowerCase() === "exit" ||
          instruction.toLowerCase() === "quit"
        ) {
          console.log("\n👋 Goodbye!\n");
          rl.close();
          if (mcpManager) {
            await mcpManager.disconnectAll();
          }
          process.exit(0);
        }

        if (!instruction) {
          rl.prompt();
          return;
        }

        try {
          console.log("\n🤖 Agent: Working...\n");

          const result = await agent.runConversation(
            instruction,
            conversationHistory
          );

          console.log(`\n🤖 Agent: ${result.answer}`);

          // Update conversation history
          conversationHistory = result.history;

          rl.prompt();
        } catch (error: any) {
          console.error(`\n❌ Error: ${error.message}\n`);
          rl.prompt();
        }
      });

      rl.on("close", async () => {
        if (mcpManager) {
          await mcpManager.disconnectAll();
        }
        process.exit(0);
      });
    } catch (error: any) {
      console.error(`\n❌ Error: ${error.message}`);
      logger.error(`Chat mode failed: ${error.message}`);
      process.exit(1);
    }
  });

// Run command (single-shot mode)
program
  .command("run")
  .description("Run the AI agent with an instruction (single-shot mode)")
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

// Prompt command
program
  .command("prompt")
  .description("Display the system prompt that will be sent to the LLM")
  .option("--no-mcp", "Disable MCP tools")
  .action(async (options: { mcp: boolean }) => {
    try {
      console.log("📋 System Prompt Preview\n");
      console.log("═══════════════════════════════════════════════════════\n");

      // Initialize tool executor with Gmail tools
      const toolExecutor = new ToolExecutor(gmailTools);

      // Load and connect to MCP servers if enabled
      if (options.mcp) {
        try {
          const configData = await fs.readFile("mcp-config.json", "utf-8");
          const config: MCPConfig = JSON.parse(configData);

          if (Object.keys(config.mcpServers).length > 0) {
            console.log(
              "⚠️  Note: MCP tools will be included in the actual prompt\n"
            );
            console.log("   Connecting to MCP servers to discover tools...\n");

            const mcpManager = new MCPClientManager();

            for (const [serverName, serverConfig] of Object.entries(
              config.mcpServers
            )) {
              try {
                await mcpManager.connectServer(serverName, serverConfig);
                console.log(`   ✓ Connected to ${serverName}`);
              } catch (error: any) {
                console.log(`   ✗ Failed to connect to ${serverName}`);
              }
            }

            const mcpTools = adaptAllMCPTools(mcpManager);
            if (mcpTools.length > 0) {
              toolExecutor.addTools(mcpTools);
              console.log(`   Added ${mcpTools.length} MCP tool(s)\n`);
            }

            await mcpManager.disconnectAll();
          }
        } catch (error: any) {
          if (error.code !== "ENOENT") {
            console.log(`   ⚠️  Could not load MCP config: ${error.message}\n`);
          }
        }
      }

      // Create a dummy agent to get the system prompt
      const apiKey =
        process.env.OPENAI_API_KEY || "dummy_key_for_prompt_display";
      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const agent = new ReActAgent(toolExecutor, apiKey, model);

      // Get the system prompt
      const systemPrompt = agent.getSystemPrompt();

      console.log("═══════════════════════════════════════════════════════\n");
      console.log(systemPrompt);
      console.log(
        "\n═══════════════════════════════════════════════════════\n"
      );

      console.log(`📊 Statistics:`);
      console.log(`   Model: ${model}`);
      console.log(`   Total Tools: ${toolExecutor.getAllTools().length}`);
      console.log(`   - Gmail Tools: ${gmailTools.length}`);
      const mcpToolCount =
        toolExecutor.getAllTools().length - gmailTools.length;
      if (mcpToolCount > 0) {
        console.log(`   - MCP Tools: ${mcpToolCount}`);
      }
      console.log("");

      process.exit(0);
    } catch (error: any) {
      console.error(`❌ Error: ${error.message}`);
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

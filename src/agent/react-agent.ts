import OpenAI from "openai";
import { ToolExecutor } from "./tool-executor.js";
import { logger, logAction } from "./logger.js";
import { AgentMessage, ReActStep } from "../types.js";

const MAX_ITERATIONS = 10;

/**
 * ReActAgent implements the ReAct (Reasoning and Acting) framework.
 * It uses an LLM to reason about tasks and execute tools in iterative cycles.
 */
export class ReActAgent {
  private openai: OpenAI;
  private toolExecutor: ToolExecutor;
  private model: string;
  private systemPrompt: string;

  /**
   * Creates a new ReActAgent instance.
   * @param toolExecutor - The tool executor containing available tools
   * @param apiKey - OpenAI API key for LLM access
   * @param model - OpenAI model to use (default: gpt-4o-mini)
   */
  constructor(
    toolExecutor: ToolExecutor,
    apiKey: string,
    model: string = "gpt-4o-mini"
  ) {
    this.openai = new OpenAI({ apiKey });
    this.toolExecutor = toolExecutor;
    this.model = model;
    this.systemPrompt = this.buildSystemPrompt();
  }

  private buildSystemPrompt(): string {
    const toolsDescription = this.toolExecutor.getToolsDescription();

    // Get current date for context
    const today = new Date();
    const dateStr = today.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const isoDate = today.toISOString().split("T")[0]; // YYYY-MM-DD format

    return `You are an AI email assistant with access to Gmail. Your goal is to help the user manage their email by reading, searching, and drafting replies.

CURRENT DATE: ${dateStr} (${isoDate})
Use this date for relative queries like "today", "yesterday", "last week", etc.

IMPORTANT: You create email DRAFTS for user review. Never auto-send emails. When you create a draft, the user will review it before sending.

Available tools:
${toolsDescription}

You must use the ReAct (Reasoning and Acting) framework to solve tasks:

1. Thought: Think about what you need to do next
2. Action: Call a tool with specific parameters
3. Observation: Receive and analyze the tool result
4. Repeat steps 1-3 until you have enough information
5. Answer: Provide a final answer to the user

Format your responses EXACTLY as follows:

Thought: [Your reasoning about what to do next]
Action: tool_name
Action Input: {"param1": "value1", "param2": "value2"}

After receiving the observation, continue with:

Thought: [Your analysis of the observation]
Action: another_tool
Action Input: {...}

OR finish with:

Thought: I now have all the information needed
Answer: [Your final response to the user]

RULES:
- Always start with a Thought
- Each Action must be on its own line
- Action Input must be valid JSON on the line immediately after Action
- Continue until you provide an Answer
- If you cannot find what you're looking for, explain this in your Answer
- Be specific and helpful in your final Answer
- When creating email drafts, write professional and appropriate content
- After creating a draft, the complete email (To, Subject, Body) will be automatically displayed to the user for review

Remember: You are creating DRAFTS, not sending emails directly. The draft content is shown immediately after creation so users can review it before opening Gmail.`;
  }

  /**
   * Runs the ReAct agent with a user instruction.
   * Executes reasoning and action cycles until the task is complete or max iterations reached.
   * @param userInstruction - The user's instruction or query
   * @param conversationHistory - Optional previous conversation history
   * @returns Final answer from the agent
   */
  async run(
    userInstruction: string,
    conversationHistory: AgentMessage[] = []
  ): Promise<string> {
    logAction("agent_start", { instruction: userInstruction });

    // Build messages: system prompt + history + new instruction
    const messages: AgentMessage[] = [
      { role: "system", content: this.systemPrompt },
      ...conversationHistory,
      { role: "user", content: userInstruction },
    ];

    let iteration = 0;
    let finalAnswer = "";

    while (iteration < MAX_ITERATIONS) {
      iteration++;
      logger.info(`--- Iteration ${iteration}/${MAX_ITERATIONS} ---`);

      try {
        // Call LLM
        const response = await this.openai.chat.completions.create({
          model: this.model,
          messages: messages as any,
          temperature: 0.7,
          max_tokens: 2000,
        });

        const content = response.choices[0]?.message?.content || "";
        messages.push({ role: "assistant", content });

        logger.info(`Agent response:\n${content}`);

        // Parse the response
        const step = this.parseReActStep(content);

        if (step.answer) {
          // Agent has finished
          finalAnswer = step.answer;
          logAction("agent_finish", { answer: finalAnswer });
          break;
        }

        if (step.action && step.actionInput) {
          // Execute the action
          try {
            const observation = await this.toolExecutor.execute(
              step.action,
              step.actionInput
            );
            const observationText =
              typeof observation === "string"
                ? observation
                : JSON.stringify(observation, null, 2);

            logger.info(
              `Observation:\n${observationText.substring(0, 500)}...`
            );

            // Add observation to messages
            messages.push({
              role: "user",
              content: `Observation: ${observationText}`,
            });
          } catch (error: any) {
            const errorMsg = `Error executing ${step.action}: ${error.message}`;
            logger.error(errorMsg);
            messages.push({
              role: "user",
              content: `Observation: ${errorMsg}`,
            });
          }
        } else {
          // Malformed response
          logger.warn("Could not parse action from response");
          messages.push({
            role: "user",
            content:
              "Please provide your response in the correct format: Thought, Action, Action Input, or Answer.",
          });
        }
      } catch (error: any) {
        logger.error(`Error in iteration ${iteration}: ${error.message}`);
        throw error;
      }
    }

    if (iteration >= MAX_ITERATIONS && !finalAnswer) {
      finalAnswer = "Maximum iterations reached. Task could not be completed.";
      logAction("agent_timeout", { iterations: MAX_ITERATIONS });
    }

    return finalAnswer;
  }

  private parseReActStep(content: string): ReActStep {
    const step: ReActStep = {};

    // Extract Thought
    const thoughtMatch = content.match(
      /Thought:\s*(.+?)(?=\n(?:Action|Answer):|$)/s
    );
    if (thoughtMatch) {
      step.thought = thoughtMatch[1].trim();
    }

    // Extract Answer (final response)
    const answerMatch = content.match(/Answer:\s*(.+)/s);
    if (answerMatch) {
      step.answer = answerMatch[1].trim();
      return step;
    }

    // Extract Action
    const actionMatch = content.match(/Action:\s*(\w+)/);
    if (actionMatch) {
      step.action = actionMatch[1].trim();
    }

    // Extract Action Input (JSON)
    const actionInputMatch = content.match(/Action Input:\s*(\{[\s\S]*?\})/);
    if (actionInputMatch) {
      try {
        step.actionInput = JSON.parse(actionInputMatch[1]);
      } catch (error) {
        logger.warn(
          `Failed to parse Action Input JSON: ${actionInputMatch[1]}`
        );
      }
    }

    return step;
  }

  /**
   * Updates the system prompt with a new prompt.
   * @param newPrompt - The new system prompt to use
   */
  updateSystemPrompt(newPrompt: string): void {
    this.systemPrompt = newPrompt;
  }

  /**
   * Adds additional tools to the agent and rebuilds the system prompt.
   * @param tools - Array of tools to add
   */
  addTools(tools: any[]): void {
    this.toolExecutor.addTools(tools);
    this.systemPrompt = this.buildSystemPrompt();
  }

  /**
   * Gets the current system prompt being used by the agent.
   * @returns The complete system prompt including tool descriptions
   */
  getSystemPrompt(): string {
    return this.systemPrompt;
  }

  /**
   * Runs the agent in conversation mode with persistent history.
   * Keeps conversation context across multiple turns.
   * @param userInstruction - The user's instruction or query
   * @param conversationHistory - Previous conversation messages (excluding system prompt)
   * @returns Object containing the answer and updated conversation history
   */
  async runConversation(
    userInstruction: string,
    conversationHistory: AgentMessage[] = []
  ): Promise<{ answer: string; history: AgentMessage[] }> {
    logAction("conversation_turn", { instruction: userInstruction });

    // Build messages: system prompt + history + new instruction
    const messages: AgentMessage[] = [
      { role: "system", content: this.systemPrompt },
      ...conversationHistory,
      { role: "user", content: userInstruction },
    ];

    let iteration = 0;
    let finalAnswer = "";
    const newMessages: AgentMessage[] = [];

    while (iteration < MAX_ITERATIONS) {
      iteration++;
      logger.info(`--- Iteration ${iteration}/${MAX_ITERATIONS} ---`);

      try {
        // Call LLM
        const response = await this.openai.chat.completions.create({
          model: this.model,
          messages: messages as any,
          temperature: 0.7,
          max_tokens: 2000,
        });

        const content = response.choices[0]?.message?.content || "";
        messages.push({ role: "assistant", content });
        newMessages.push({ role: "assistant", content });

        logger.info(`Agent response:\n${content}`);

        // Parse the response
        const step = this.parseReActStep(content);

        if (step.answer) {
          // Agent has finished
          finalAnswer = step.answer;
          logAction("conversation_complete", { answer: finalAnswer });
          break;
        }

        if (step.action && step.actionInput) {
          // Execute the action
          try {
            const observation = await this.toolExecutor.execute(
              step.action,
              step.actionInput
            );
            const observationText =
              typeof observation === "string"
                ? observation
                : JSON.stringify(observation, null, 2);

            logger.info(
              `Observation:\n${observationText.substring(0, 500)}...`
            );

            // Add observation to messages
            const obsMessage = {
              role: "user" as const,
              content: `Observation: ${observationText}`,
            };
            messages.push(obsMessage);
            newMessages.push(obsMessage);
          } catch (error: any) {
            const errorMsg = `Error executing ${step.action}: ${error.message}`;
            logger.error(errorMsg);
            const errMessage = {
              role: "user" as const,
              content: `Observation: ${errorMsg}`,
            };
            messages.push(errMessage);
            newMessages.push(errMessage);
          }
        } else {
          // Malformed response
          logger.warn("Could not parse action from response");
          const promptMessage = {
            role: "user" as const,
            content:
              "Please provide your response in the correct format: Thought, Action, Action Input, or Answer.",
          };
          messages.push(promptMessage);
          newMessages.push(promptMessage);
        }
      } catch (error: any) {
        logger.error(`Error in iteration ${iteration}: ${error.message}`);
        throw error;
      }
    }

    if (iteration >= MAX_ITERATIONS && !finalAnswer) {
      finalAnswer = "Maximum iterations reached. Task could not be completed.";
      logAction("conversation_timeout", { iterations: MAX_ITERATIONS });
    }

    // Return answer and updated history (excluding system prompt)
    const updatedHistory = [
      ...conversationHistory,
      { role: "user" as const, content: userInstruction },
      ...newMessages,
    ];

    return { answer: finalAnswer, history: updatedHistory };
  }
}

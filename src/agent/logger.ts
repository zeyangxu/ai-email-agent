/**
 * Logging module for the AI email agent.
 * Provides structured logging with timestamps and multiple transports.
 */
import winston from "winston";

const { combine, timestamp, printf, colorize } = winston.format;

const logFormat = printf(({ level, message, timestamp }) => {
  return `[${timestamp}] [${level}] ${message}`;
});

export const logger = winston.createLogger({
  level: "info",
  format: combine(timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), logFormat),
  transports: [
    new winston.transports.Console({
      format: combine(
        colorize(),
        timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        logFormat
      ),
    }),
    new winston.transports.File({
      filename: "agent.log",
      format: combine(timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), logFormat),
    }),
  ],
});

/**
 * Logs an agent action with details.
 * @param action - The action being performed
 * @param details - Additional details about the action
 */
export function logAction(action: string, details: any) {
  logger.info(`action: ${action} | ${JSON.stringify(details)}`);
}

/**
 * Logs an error with details.
 * @param error - The error description
 * @param details - Additional error details
 */
export function logError(error: string, details: any) {
  logger.error(`error: ${error} | ${JSON.stringify(details)}`);
}

/**
 * Logs a tool call with parameters.
 * @param toolName - The name of the tool being called
 * @param params - The parameters passed to the tool
 */
export function logToolCall(toolName: string, params: any) {
  logger.info(`tool_call: ${toolName} | params: ${JSON.stringify(params)}`);
}

/**
 * Logs a tool result (truncated to 200 characters).
 * @param toolName - The name of the tool that executed
 * @param result - The result returned by the tool
 */
export function logToolResult(toolName: string, result: any) {
  logger.info(
    `tool_result: ${toolName} | result: ${JSON.stringify(result).substring(
      0,
      200
    )}...`
  );
}

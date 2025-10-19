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

export function logAction(action: string, details: any) {
  logger.info(`action: ${action} | ${JSON.stringify(details)}`);
}

export function logError(error: string, details: any) {
  logger.error(`error: ${error} | ${JSON.stringify(details)}`);
}

export function logToolCall(toolName: string, params: any) {
  logger.info(`tool_call: ${toolName} | params: ${JSON.stringify(params)}`);
}

export function logToolResult(toolName: string, result: any) {
  logger.info(
    `tool_result: ${toolName} | result: ${JSON.stringify(result).substring(
      0,
      200
    )}...`
  );
}

import fs from "fs/promises";
import path from "path";
import { logger } from "../agent/logger.js";

const CREDENTIALS_DIR = ".credentials";
const TOKEN_FILE = path.join(CREDENTIALS_DIR, "tokens.json");

export interface TokenData {
  access_token: string;
  refresh_token?: string;
  scope: string;
  token_type: string;
  expiry_date: number;
}

export async function saveTokens(tokens: TokenData): Promise<void> {
  try {
    await fs.mkdir(CREDENTIALS_DIR, { recursive: true });
    await fs.writeFile(TOKEN_FILE, JSON.stringify(tokens, null, 2));
    logger.info("Tokens saved successfully");
  } catch (error) {
    logger.error(`Failed to save tokens: ${error}`);
    throw error;
  }
}

export async function loadTokens(): Promise<TokenData | null> {
  try {
    const data = await fs.readFile(TOKEN_FILE, "utf-8");
    const tokens = JSON.parse(data) as TokenData;
    logger.info("Tokens loaded successfully");
    return tokens;
  } catch (error: any) {
    if (error.code === "ENOENT") {
      logger.warn("No tokens found. Please authenticate first.");
      return null;
    }
    logger.error(`Failed to load tokens: ${error}`);
    throw error;
  }
}

export async function deleteTokens(): Promise<void> {
  try {
    await fs.unlink(TOKEN_FILE);
    logger.info("Tokens deleted successfully");
  } catch (error: any) {
    if (error.code !== "ENOENT") {
      logger.error(`Failed to delete tokens: ${error}`);
      throw error;
    }
  }
}

export function isTokenExpired(expiryDate: number): boolean {
  return Date.now() >= expiryDate;
}

/**
 * Token storage module for managing OAuth2 tokens.
 * Handles saving, loading, and checking token expiry.
 */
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

/**
 * Saves OAuth2 tokens to local storage.
 * Creates the credentials directory if it doesn't exist.
 * @param tokens - The token data to save
 * @throws Error if file write fails
 */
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

/**
 * Loads OAuth2 tokens from local storage.
 * @returns Token data if found, null if no tokens exist
 * @throws Error if file read fails (other than not found)
 */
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

/**
 * Deletes stored OAuth2 tokens.
 * Used for logout or re-authentication.
 */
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

/**
 * Checks if a token has expired.
 * @param expiryDate - Token expiry timestamp in milliseconds
 * @returns True if token is expired, false otherwise
 */
export function isTokenExpired(expiryDate: number): boolean {
  return Date.now() >= expiryDate;
}

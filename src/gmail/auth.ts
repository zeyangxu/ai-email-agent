import { google } from "googleapis";
import http from "http";
import { URL } from "url";
import open from "open";
import { saveTokens, loadTokens, TokenData } from "./token-store.js";
import { logger } from "../agent/logger.js";

const SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.compose",
  "https://www.googleapis.com/auth/gmail.modify",
];

/**
 * GmailAuth handles OAuth2 authentication for Gmail API access.
 * Manages the OAuth2 flow and token management.
 */
export class GmailAuth {
  private oauth2Client: any;

  /**
   * Creates a new GmailAuth instance.
   * Initializes OAuth2 client with credentials from environment variables.
   * @throws Error if GMAIL_CLIENT_ID or GMAIL_CLIENT_SECRET are not set
   */
  constructor() {
    const clientId = process.env.GMAIL_CLIENT_ID;
    const clientSecret = process.env.GMAIL_CLIENT_SECRET;
    const redirectUri =
      process.env.GMAIL_REDIRECT_URI || "http://localhost:3000/oauth2callback";

    if (!clientId || !clientSecret) {
      throw new Error(
        "GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET must be set in environment variables"
      );
    }

    this.oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      redirectUri
    );
  }

  /**
   * Starts the OAuth2 authentication flow.
   * Opens the browser for user consent and handles the callback.
   * Saves tokens to local storage upon successful authentication.
   * @returns Promise that resolves when authentication is complete
   */
  async authenticate(): Promise<void> {
    return new Promise((resolve, reject) => {
      const authUrl = this.oauth2Client.generateAuthUrl({
        access_type: "offline",
        scope: SCOPES,
        prompt: "consent",
      });

      logger.info("Opening browser for authentication...");
      console.log(
        "\nIf the browser does not open automatically, visit this URL:"
      );
      console.log(authUrl);
      console.log("");

      const server = http.createServer(async (req, res) => {
        try {
          if (req.url?.startsWith("/oauth2callback")) {
            const url = new URL(req.url, `http://${req.headers.host}`);
            const code = url.searchParams.get("code");

            if (!code) {
              res.writeHead(400, { "Content-Type": "text/html" });
              res.end("<h1>Authentication failed: No code received</h1>");
              reject(new Error("No authorization code received"));
              return;
            }

            res.writeHead(200, { "Content-Type": "text/html" });
            res.end(
              "<h1>Authentication successful!</h1><p>You can close this window.</p>"
            );

            const { tokens } = await this.oauth2Client.getToken(code);
            this.oauth2Client.setCredentials(tokens);

            await saveTokens(tokens as TokenData);

            server.close();
            logger.info("Authentication successful");
            resolve();
          }
        } catch (error) {
          logger.error(`Authentication error: ${error}`);
          res.writeHead(500, { "Content-Type": "text/html" });
          res.end("<h1>Authentication error</h1>");
          server.close();
          reject(error);
        }
      });

      server.listen(3000, () => {
        open(authUrl);
      });

      server.on("error", (error) => {
        logger.error(`Server error: ${error}`);
        reject(error);
      });
    });
  }

  /**
   * Gets an authenticated OAuth2 client for Gmail API calls.
   * Loads tokens from storage and sets up automatic token refresh.
   * @returns Authenticated OAuth2 client
   * @throws Error if no tokens are found (user needs to authenticate first)
   */
  async getAuthClient(): Promise<any> {
    const tokens = await loadTokens();

    if (!tokens) {
      throw new Error(
        "No authentication tokens found. Please run: npm run auth"
      );
    }

    this.oauth2Client.setCredentials(tokens);

    // Set up automatic token refresh
    this.oauth2Client.on("tokens", async (newTokens: any) => {
      if (newTokens.refresh_token) {
        tokens.refresh_token = newTokens.refresh_token;
      }
      tokens.access_token = newTokens.access_token;
      tokens.expiry_date = newTokens.expiry_date;
      await saveTokens(tokens);
      logger.info("Tokens refreshed automatically");
    });

    return this.oauth2Client;
  }
}

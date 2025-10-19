# Quick Setup Guide

Follow these steps to get your AI Email Agent running:

## 1. Install Dependencies

```bash
npm install
```

## 2. Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Save it securely

## 3. Set Up Google Cloud Console

### Create a Project
1. Go to https://console.cloud.google.com/
2. Create a new project or select an existing one

### Enable Gmail API
1. Navigate to "APIs & Services" → "Library"
2. Search for "Gmail API"
3. Click "Enable"

### Create OAuth2 Credentials
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. If prompted, configure OAuth consent screen:
   - Choose "External" user type
   - Fill in app name and your email
   - Add scopes: `gmail.readonly`, `gmail.compose`, `gmail.modify`
   - Add your email as a test user
4. For application type, choose "Desktop app"
5. Click "Create"
6. Download or copy:
   - Client ID
   - Client Secret

### Configure Redirect URI
1. In your OAuth client configuration
2. Add authorized redirect URI: `http://localhost:3000/oauth2callback`
3. Save

## 4. Configure Environment Variables

Copy the example environment file:
```bash
cp env.example .env
```

Edit `.env` with your credentials:
```env
OPENAI_API_KEY=sk-...
GMAIL_CLIENT_ID=your_client_id.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=your_client_secret
GMAIL_REDIRECT_URI=http://localhost:3000/oauth2callback
```

## 5. Build the Project

```bash
npm run build
```

## 6. Authenticate with Gmail

```bash
npm run auth
```

This will:
- Open your browser
- Ask you to log in to Google
- Request permission to access Gmail
- Save tokens locally

**Important:** During first authentication, Google will show a warning that the app is not verified. Click "Advanced" → "Go to [App Name] (unsafe)" to proceed. This is normal for development apps.

## 7. Test the Agent

Try a simple command:
```bash
npm run agent "Search for emails from today"
```

## 8. (Optional) Configure MCP Servers

Edit `mcp-config.json` to add external tools:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/you/Documents"]
    }
  }
}
```

## Troubleshooting

### "App is not verified" warning
This is expected for development. Click "Advanced" → "Go to app" to proceed.

### "redirect_uri_mismatch" error
Make sure `http://localhost:3000/oauth2callback` is added to your OAuth client's authorized redirect URIs.

### "Access blocked: This app's request is invalid"
You need to add your email as a test user in the OAuth consent screen.

### Port 3000 already in use
Change the port in both `.env` (GMAIL_REDIRECT_URI) and Google Cloud Console redirect URIs.

## Next Steps

Once set up, try these examples:

```bash
# Draft a new email
npm run agent "Draft an email to john@example.com about the project update"

# Search emails
npm run agent "Find all emails from last week about meetings"

# Summarize inbox
npm run agent "Summarize my emails from today"
```

See the main README.md for more usage examples and documentation.


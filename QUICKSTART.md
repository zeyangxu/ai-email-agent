# Quick Start Guide

Get your AI Email Agent running in 5 minutes!

## Prerequisites
- Node.js 18+ installed
- OpenAI API key
- Gmail account

## Step-by-Step Setup

### 1. Install Dependencies (1 min)
```bash
npm install
```

### 2. Configure Environment (2 min)
```bash
cp env.example .env
```

Edit `.env` and add:
- Your OpenAI API key
- Your Gmail OAuth2 credentials (see SETUP.md for details)

### 3. Build Project (30 sec)
```bash
npm run build
```

### 4. Authenticate with Gmail (1 min)
```bash
npm run auth
```
A browser will open for you to log in and grant permissions.

### 5. Run Your First Command (30 sec)
```bash
npm run agent "Search for emails from today"
```

## That's It!

You now have a working AI email agent. Try these next:

```bash
# Single-shot: Run one command and exit
npm run agent "Draft an email to friend@example.com saying hello"

# Interactive: Have a conversation
npm run chat
# Then type your instructions interactively

# Summarize inbox
npm run agent "Summarize my emails from today"

# Reply to an email
npm run agent "Reply to the latest email from john@example.com"

# View the system prompt (for debugging)
npm run prompt
```

### Two Modes Available

**Chat Mode** (`npm run chat`): Interactive conversations with context
**Single-Shot** (`npm run agent "<task>"`): One task, then exit

## Need Help?

- **Full documentation**: See README.md
- **Detailed setup**: See SETUP.md
- **More examples**: See EXAMPLES.md

## Common Issues

**"OPENAI_API_KEY not set"**
→ Edit `.env` and add your OpenAI API key

**"No authentication tokens found"**
→ Run `npm run auth`

**"App is not verified" warning from Google**
→ Click "Advanced" → "Go to app (unsafe)" - this is normal for development

**Port 3000 already in use**
→ Change the port in `.env` and Google Cloud Console

## What Gets Created?

The agent creates **email drafts** for you to review. It never sends automatically.

After creating a draft, the agent displays the complete email content right in your terminal:
- Draft ID and preview URL
- To, Subject, and Body
- Nicely formatted for review

Click the preview URL to open the draft in Gmail, make any edits, and send it manually.

## Architecture Overview

```
User Command
    ↓
ReAct Agent (thinks + acts in cycles)
    ↓
Tool Executor
    ↓
Gmail API Tools: search_email, get_email_by_id, send_email
    ↓
Gmail API (drafts created)
    ↓
User Reviews & Sends
```

## Next Steps

1. Read EXAMPLES.md for more use cases
2. Configure MCP servers in `mcp-config.json` for extended capabilities
3. Check `agent.log` for detailed action logs
4. Explore the code in `src/` directory

Enjoy your AI email assistant! 🚀


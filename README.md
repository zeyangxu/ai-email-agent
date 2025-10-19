# AI Email Agent

A ReAct-based AI email agent built with TypeScript and Node.js that integrates with Gmail API for intelligent email management. The agent can read, search, and draft emails, and supports consuming external MCP (Model Context Protocol) tools.

## Features

- **ReAct Framework**: Uses reasoning and acting cycles for intelligent decision-making
- **Gmail Integration**: Full access to Gmail via OAuth2 authentication
- **Draft Creation**: Creates email drafts for user review (never auto-sends)
- **MCP Support**: Can consume tools from external MCP servers
- **Structured Logging**: All actions logged with timestamps
- **TypeScript**: Type-safe implementation with strict mode

## Use Cases

1. **Draft Emails**: Generate professional emails to specified recipients
2. **Reply to Emails**: Find specific emails and create appropriate replies
3. **Email Summaries**: Summarize daily emails and classify importance
4. **Housekeeping**: Identify spam/ads for potential deletion

## Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenAI API key
- Google Cloud Console project with Gmail API enabled

## Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd llm-agent-template
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up Google Cloud Console**

   a. Go to [Google Cloud Console](https://console.cloud.google.com/)
   
   b. Create a new project or select existing one
   
   c. Enable Gmail API:
      - Navigate to "APIs & Services" → "Library"
      - Search for "Gmail API"
      - Click "Enable"
   
   d. Create OAuth2 credentials:
      - Go to "APIs & Services" → "Credentials"
      - Click "Create Credentials" → "OAuth client ID"
      - Choose "Desktop app" or "Web application"
      - Add authorized redirect URI: `http://localhost:3000/oauth2callback`
      - Download credentials (Client ID and Client Secret)

4. **Configure environment variables**

Create a `.env` file in the project root:

```env
# OpenAI API Key
OPENAI_API_KEY=your_openai_api_key_here

# Gmail OAuth2 Credentials
GMAIL_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=your_client_secret_here
GMAIL_REDIRECT_URI=http://localhost:3000/oauth2callback

# Optional: OpenAI Model (default: gpt-4o-mini)
OPENAI_MODEL=gpt-4o-mini
```

5. **Build the project**
```bash
npm run build
```

## Authentication

Before using the agent, authenticate with Gmail:

```bash
npm run auth
```

This will:
1. Open your browser for Google authentication
2. Request permission to access your Gmail
3. Save authentication tokens locally in `.credentials/tokens.json`

You only need to do this once. Tokens are automatically refreshed when expired.

## Usage

The agent supports two modes: **single-shot** and **interactive chat**.

### Single-Shot Mode

Run a single task and exit:

```bash
npm run agent "<your instruction>"
```

### Interactive Chat Mode

Start a conversation with the agent:

```bash
npm run chat
```

In chat mode, you can:
- Have multi-turn conversations
- Ask follow-up questions
- Build on previous context
- Type `exit` or `quit` to end the session

### Example Use Cases

1. **Draft a new email**
```bash
npm run agent "Draft an email to john@example.com about tomorrow's project meeting at 2 PM"
```

2. **Reply to an email**
```bash
npm run agent "Reply to the email from jane@example.com about the quarterly report"
```

3. **Summarize daily emails**
```bash
npm run agent "Summarize all emails I received today and tell me which ones are important"
```

4. **Find spam emails**
```bash
npm run agent "Find all spam and promotional emails from the last week"
```

5. **Search specific emails**
```bash
npm run agent "Find all emails from alice@example.com about the budget"
```

6. **Interactive conversation**
```bash
npm run chat

# Then have a conversation:
👤 You: Find emails from today
🤖 Agent: [searches and shows results]

👤 You: Reply to the one from John
🤖 Agent: [creates draft reply]

👤 You: exit
```

### CLI Commands

- `npm run auth` - Authenticate with Gmail
- `npm run agent "<instruction>"` - Run agent with instruction (single-shot)
- `npm run chat` - Start interactive chat session (multi-turn)
- `npm run prompt` - Display the system prompt sent to the LLM
- `npm start config` - Show MCP configuration
- `npm run dev` - Run in development mode with tsx

### View System Prompt

To see the exact prompt sent to the LLM (useful for debugging):
```bash
npm run prompt
```

This will display:
- The complete system prompt with instructions
- All available tools and their descriptions
- Statistics about loaded tools (Gmail + MCP)

You can also view the prompt without MCP tools:
```bash
npm start prompt --no-mcp
```

### Disable MCP Tools

To run without MCP tools:
```bash
# Single-shot mode
npm start run "<instruction>" --no-mcp

# Chat mode
npm start chat --no-mcp
```

### Interactive Chat vs Single-Shot

**Use Chat Mode When:**
- You want to have a back-and-forth conversation
- You need to refine or follow up on previous requests
- You're exploring your inbox iteratively
- You want to build on context from previous queries

**Use Single-Shot When:**
- You have a one-time task
- You're running from scripts or automation
- You want the agent to exit after completing the task

## MCP Integration

The agent can consume tools from external MCP servers to extend its capabilities.

### Configure MCP Servers

Edit `mcp-config.json`:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/files"]
    },
    "brave-search": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-brave-search"],
      "env": {
        "BRAVE_API_KEY": "your_brave_api_key"
      }
    }
  }
}
```

### View MCP Configuration

```bash
npm start config
```

## Available Tools

The agent has access to these Gmail tools:

### search_email
Search for emails using Gmail query syntax.

**Parameters:**
- `query` (optional): Search query (e.g., "from:john@example.com subject:meeting")
- `maxResults` (optional): Maximum results to return (default: 10)
- `after` (optional): Find emails after date (YYYY/MM/DD)
- `before` (optional): Find emails before date (YYYY/MM/DD)

### get_email_by_id
Get full content of an email by message ID.

**Parameters:**
- `messageId` (required): The unique message ID

### send_email
Create a draft email (new or reply).

**Parameters:**
- `to` (required): Recipient email address
- `subject` (required): Email subject
- `body` (required): Email body (plain text)
- `threadId` (optional): Thread ID for replies
- `inReplyTo` (optional): Message-ID header for threading
- `references` (optional): References header for threading

**Note:** This creates a DRAFT for user review, it does NOT send automatically.

**Output:** After creating the draft, the tool displays:
- Draft ID and preview URL
- Complete email content (To, Subject, Body)
- Formatted for easy review in the console

## Project Structure

```
llm-agent-template/
├── src/
│   ├── index.ts              # CLI entry point
│   ├── agent/
│   │   ├── react-agent.ts    # ReAct loop implementation
│   │   ├── tool-executor.ts  # Tool execution engine
│   │   └── logger.ts         # Action logging
│   ├── tools/
│   │   ├── gmail/
│   │   │   ├── search-email.ts
│   │   │   ├── get-email.ts
│   │   │   └── send-email.ts
│   │   └── index.ts          # Tool registry
│   ├── gmail/
│   │   ├── auth.ts           # OAuth2 flow
│   │   ├── client.ts         # Gmail API client
│   │   └── token-store.ts    # Token storage/refresh
│   ├── mcp/
│   │   ├── client.ts         # MCP client implementation
│   │   └── tool-adapter.ts   # MCP tool adapter
│   └── types.ts              # Shared TypeScript types
├── package.json
├── tsconfig.json
├── mcp-config.json
└── README.md
```

## How It Works

### ReAct Framework

The agent uses the ReAct (Reasoning and Acting) framework:

1. **Thought**: Agent reasons about what to do next
2. **Action**: Agent calls a tool with specific parameters
3. **Observation**: Agent receives and analyzes tool results
4. **Repeat**: Continues until task is complete (max 10 iterations)
5. **Answer**: Provides final response to user

### Date Awareness

The agent is automatically aware of the current date. The system prompt includes:
- Current date in human-readable format (e.g., "Monday, January 15, 2024")
- ISO format date (YYYY-MM-DD) for Gmail queries

This enables natural queries like:
- "Show me emails from today"
- "Summarize emails from last week"
- "Find messages from yesterday"

Example flow:
```
User: "Reply to John's email about the meeting"

Thought: I need to find John's email first
Action: search_email
Input: {"query": "from:john subject:meeting"}
Observation: [Found email with ID: abc123]

Thought: Now I need to read the full email
Action: get_email_by_id
Input: {"messageId": "abc123"}
Observation: [Email content about meeting on Friday]

Thought: I'll create a reply confirming attendance
Action: send_email
Input: {
  "to": "john@example.com",
  "subject": "Re: Meeting",
  "body": "Thanks John, I'll be there on Friday.",
  "threadId": "thread123",
  "inReplyTo": "<msg-id>",
  "references": "<ref>"
}
Observation: [Draft created: draft456]

Answer: I've created a draft reply to John's email about the meeting...
```

## Logging

All actions are logged to:
- Console (with colors)
- `agent.log` file

Log format: `[timestamp] [level] action: details`

## Configuration

### Environment Variables

- `OPENAI_API_KEY` - Your OpenAI API key (required)
- `GMAIL_CLIENT_ID` - Gmail OAuth2 client ID (required)
- `GMAIL_CLIENT_SECRET` - Gmail OAuth2 client secret (required)
- `GMAIL_REDIRECT_URI` - OAuth2 redirect URI (default: http://localhost:3000/oauth2callback)
- `OPENAI_MODEL` - OpenAI model to use (default: gpt-4o-mini)

### Gmail API Quotas

Gmail API has the following quotas:
- 1 billion queries per day
- 250 queries per user per second
- 25,000 quota units per user per second

Each API call consumes quota units:
- List messages: 5 units
- Get message: 5 units
- Create draft: 10 units

For most use cases, these limits are more than sufficient.

## Security Considerations

- Tokens are stored locally in `.credentials/tokens.json`
- Never commit `.env` or `.credentials/` to version control
- OAuth2 tokens are automatically refreshed
- All emails are created as drafts for review before sending
- MCP servers run in isolated processes

## Troubleshooting

### "No authentication tokens found"
Run `npm run auth` to authenticate with Gmail.

### "OPENAI_API_KEY not set"
Create a `.env` file with your OpenAI API key.

### "Failed to connect to MCP server"
Check that:
- The MCP server command and args are correct
- Required environment variables are set
- The MCP server is installed

### "Maximum iterations reached"
The agent couldn't complete the task in 10 iterations. Try:
- Simplifying your instruction
- Being more specific about what you want
- Breaking complex tasks into smaller ones

### Debug the agent behavior
Use `npm run prompt` to see the exact instructions being sent to the LLM. This helps understand:
- What tools the agent knows about
- What instructions it's following
- If MCP tools are being loaded correctly
- The current date being provided to the agent

## Development

### Run in development mode
```bash
npm run dev -- run "your instruction"
```

### Build TypeScript
```bash
npm run build
```

### Run built version
```bash
npm start run "your instruction"
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgments

- Built with [OpenAI API](https://platform.openai.com/)
- Uses [Gmail API](https://developers.google.com/gmail/api)
- Supports [Model Context Protocol](https://modelcontextprotocol.io/)
- ReAct framework based on [Yao et al., 2022](https://arxiv.org/abs/2210.03629)


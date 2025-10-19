# Interactive Chat Mode Guide

The AI Email Agent supports an interactive chat mode that allows you to have multi-turn conversations with the agent while maintaining context.

## Starting Chat Mode

```bash
npm run chat
```

You'll see:
```
🤖 AI Email Agent - Interactive Chat Mode

Type your instructions and press Enter.
Type "exit", "quit", or press Ctrl+C to end the session.

═══════════════════════════════════════════════════════

👤 You: 
```

## Features

### Context Preservation

The agent remembers your entire conversation history, so you can:
- Ask follow-up questions
- Reference previous results
- Build on earlier requests
- Refine your instructions

### Example Conversation

```
👤 You: Find emails from today

🤖 Agent: I found 5 emails from today:
1. John Smith - "Project Update"
2. Jane Doe - "Meeting Tomorrow"
...

👤 You: Show me more details about the one from John

🤖 Agent: [Displays full email from John about project update]

👤 You: Draft a reply thanking him and confirming I received it

🤖 Agent: I've created a draft reply...

👤 You: exit

👋 Goodbye!
```

## Use Cases

### 1. Email Triage

```
You: Show me unread emails from today
Agent: [Lists unread emails]

You: Which ones are important?
Agent: [Analyzes and highlights important ones]

You: Reply to the one from Sarah
Agent: [Creates draft reply]
```

### 2. Email Search & Discovery

```
You: Find emails about the quarterly report
Agent: [Shows search results]

You: Show me the most recent one
Agent: [Displays full email]

You: Who else was CC'd on this?
Agent: [Lists CC recipients]
```

### 3. Iterative Drafting

```
You: Draft an email to the team about the project deadline
Agent: [Creates draft]

You: Make it more urgent
Agent: [Updates draft with urgent tone]

You: Add a bullet point about the budget
Agent: [Adds budget point to draft]
```

### 4. Multi-Step Tasks

```
You: Find the latest invoice email
Agent: [Finds and displays invoice]

You: Forward it to accounting@company.com
Agent: [Creates forward draft]

You: Now find last month's invoice too
Agent: [Searches for previous invoice]
```

## Commands

- **Regular message**: Type anything and press Enter
- **Exit**: Type `exit`, `quit`, or press `Ctrl+C`
- **Empty line**: Press Enter without typing to get a new prompt

## Tips

### Be Natural

You can ask follow-up questions naturally:
- "Show me more details"
- "What about the sender?"
- "Reply to that one"

The agent understands context from previous turns.

### Reference Previous Results

```
You: Find emails from John
Agent: [Lists 3 emails]

You: Reply to the second one
Agent: [Knows which email you mean]
```

### Refine Your Requests

```
You: Summarize my emails
Agent: [Provides brief summary]

You: Give me more details about the important ones
Agent: [Expands on important emails]
```

### Multi-Turn Workflows

```
You: Find client emails from this week
Agent: [Shows client emails]

You: Are any of them urgent?
Agent: [Identifies urgent ones]

You: Draft replies to the urgent ones
Agent: [Creates multiple drafts]
```

## Advantages Over Single-Shot Mode

| Feature | Chat Mode | Single-Shot |
|---------|-----------|-------------|
| Context preservation | ✅ Yes | ❌ No |
| Follow-up questions | ✅ Natural | ❌ Must restart |
| Iterative refinement | ✅ Easy | ❌ New command each time |
| Session management | ✅ One session | ❌ Exit after task |
| Exploration | ✅ Great for browsing | ❌ Better for specific tasks |

## Technical Details

### Conversation History

The agent maintains a complete conversation history including:
- Your messages
- Agent responses
- Tool calls and observations
- All context from previous turns

This history is passed to the LLM with each new request, allowing it to understand context.

### Memory Limits

The conversation history grows with each turn. Very long conversations may:
- Approach token limits
- Slow down response time
- Increase API costs

For best performance, start a new session for unrelated topics.

### Exit and Restart

When you exit chat mode, the conversation history is lost. Starting a new session begins fresh.

## Examples by Scenario

### Morning Email Review

```bash
npm run chat

You: What emails did I receive today?
Agent: [Lists today's emails]

You: Any that need urgent attention?
Agent: [Highlights urgent ones]

You: Reply to the urgent ones
Agent: [Creates drafts for urgent emails]

You: Summarize the rest
Agent: [Provides summary of non-urgent emails]

You: exit
```

### Email Search Session

```bash
npm run chat

You: Find emails about the project deadline
Agent: [Shows relevant emails]

You: When was the latest one sent?
Agent: [Provides date and time]

You: Show me the full content
Agent: [Displays complete email]

You: Who should I forward this to?
Agent: [Suggests recipients based on content]

You: exit
```

### Draft Review & Editing

```bash
npm run chat

You: Draft an email to clients about the new feature
Agent: [Creates draft]

You: Make it shorter
Agent: [Provides condensed version]

You: Add emphasis on the launch date
Agent: [Updates draft with emphasis]

You: Perfect, thanks
Agent: The draft has been created and is ready for review.

You: exit
```

## Best Practices

1. **Start specific**: Begin with a clear task
2. **Build on context**: Use pronouns ("it", "that one") for follow-ups
3. **Exit when done**: Don't leave sessions running indefinitely
4. **New session for new topics**: Start fresh for unrelated email tasks
5. **Review drafts**: Always check generated drafts before sending

## Troubleshooting

**Agent loses context?**
- Conversation history should persist within a session
- If it seems lost, restart chat mode

**Slow responses?**
- Long conversations may slow down
- Exit and start a new session

**Can't reference previous results?**
- Make sure you're in chat mode, not running single-shot commands
- The agent only remembers within the same session

## Comparison

```bash
# Single-shot: Each command is independent
npm run agent "Find emails from John"
npm run agent "Reply to John's email"  # Agent doesn't know which email

# Chat: Commands build on each other
npm run chat
You: Find emails from John
You: Reply to the latest one  # Agent knows which email from context
```

Ready to chat? Run `npm run chat` to get started! 🚀


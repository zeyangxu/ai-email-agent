# Usage Examples

Here are practical examples of using the AI Email Agent for various tasks.

## 1. Drafting New Emails

### Simple Draft
```bash
npm run agent "Draft an email to sarah@company.com thanking her for the presentation yesterday"
```

### Detailed Draft
```bash
npm run agent "Draft an email to team@company.com about the quarterly planning meeting next Tuesday at 2 PM in Conference Room B. Include an agenda: budget review, project updates, and Q&A."
```

### Professional Draft
```bash
npm run agent "Write a professional email to client@external.com introducing our new product features and requesting a follow-up call next week"
```

## 2. Replying to Emails

### Find and Reply
```bash
npm run agent "Reply to the email from michael@company.com about the budget report, letting him know I'll send it by Friday"
```

### Reply to Recent Email
```bash
npm run agent "Find the most recent email from jennifer@company.com and reply confirming the meeting time"
```

### Reply to Specific Subject
```bash
npm run agent "Reply to the email with subject 'Project Deadline' and confirm that we're on track"
```

## 3. Email Summaries

### Daily Summary
```bash
npm run agent "Summarize all emails I received today"
```

**Note:** The agent is automatically aware of today's date and will search accordingly. You don't need to specify the actual date.

### Weekly Summary
```bash
npm run agent "Give me a summary of emails from the last 7 days and categorize them by importance"
```

### Summary by Sender
```bash
npm run agent "Summarize all emails from alex@company.com this week"
```

### Summary by Topic
```bash
npm run agent "Find and summarize all emails about the marketing campaign"
```

## 4. Email Search

### Search by Sender
```bash
npm run agent "Show me all emails from hr@company.com"
```

### Search by Date Range
```bash
npm run agent "Find emails from last week about the product launch"
```

### Search by Subject
```bash
npm run agent "Find all emails with 'invoice' in the subject"
```

### Complex Search
```bash
npm run agent "Search for unread emails from clients that mention 'urgent' or 'ASAP'"
```

## 5. Email Housekeeping

### Identify Spam
```bash
npm run agent "Find all promotional and spam emails from the last month"
```

### Find Old Emails
```bash
npm run agent "List all emails older than 6 months that might be safe to delete"
```

### Identify Newsletters
```bash
npm run agent "Find all newsletter and subscription emails"
```

### Find Large Threads
```bash
npm run agent "Find email threads with more than 10 messages"
```

## 6. Email Analysis

### Identify Action Items
```bash
npm run agent "Go through my emails from today and identify any that require a response"
```

### Find Attachments
```bash
npm run agent "Find emails from this week that have attachments"
```

### Priority Emails
```bash
npm run agent "Tell me which emails from today are most important and why"
```

### Unanswered Emails
```bash
npm run agent "Find emails from the last 3 days that I haven't replied to yet"
```

## 7. Specific Email Management

### Follow-up Reminder
```bash
npm run agent "Find emails where I said I would follow up but haven't yet"
```

### Meeting-Related Emails
```bash
npm run agent "Find all emails about meetings scheduled for next week"
```

### Client Communications
```bash
npm run agent "Show me all recent communication with clients"
```

## 8. Advanced Use Cases

### Multiple Actions
```bash
npm run agent "Find the budget report email from finance@company.com, read it, and draft a response acknowledging receipt"
```

### Conditional Actions
```bash
npm run agent "If there are any urgent emails from my manager today, summarize them and draft appropriate responses"
```

### Bulk Operations
```bash
npm run agent "Find all emails from marketing newsletters and list them for potential cleanup"
```

## Date-Aware Queries

The agent automatically knows the current date, so you can use natural language:

```bash
# These all work without specifying dates
npm run agent "Find emails from today"
npm run agent "Show me yesterday's messages"
npm run agent "Summarize this week's emails"
npm run agent "Find emails from last Monday"
```

The agent calculates the actual dates based on today and uses the correct Gmail search syntax.

## Tips for Best Results

### Be Specific
❌ Bad: "Check my email"
✅ Good: "Show me emails from today that need a response"

### Include Context
❌ Bad: "Reply to John"
✅ Good: "Reply to John's email about the project timeline, confirming the deadline"

### Use Natural Language
You don't need to use technical terms. The agent understands natural instructions:
- "Find emails from my boss"
- "Draft a thank you note to the interviewer"
- "What did Sarah say about the meeting?"

### Break Down Complex Tasks
For very complex tasks, break them into steps:
```bash
# Step 1
npm run agent "Find the contract email from legal@company.com"

# Step 2 (using info from step 1)
npm run agent "Draft a response to email ID xyz confirming we reviewed the contract"
```

## Gmail Search Syntax

The agent understands Gmail search operators:

- `from:sender@email.com` - Emails from specific sender
- `to:recipient@email.com` - Emails to specific recipient
- `subject:keyword` - Emails with keyword in subject
- `after:2024/01/01` - Emails after date
- `before:2024/12/31` - Emails before date
- `has:attachment` - Emails with attachments
- `is:unread` - Unread emails
- `is:starred` - Starred emails

You can combine these:
```bash
npm run agent "Find unread emails from clients with attachments sent after last Monday"
```

## Viewing Draft Emails

After the agent creates a draft, you'll see the complete email content displayed in your terminal:
```
============================================================
✅ Draft Email Created Successfully!
============================================================

📧 Draft ID: r123456789
🔗 Preview URL: https://mail.google.com/mail/u/0/#drafts?compose=r123456789

────────────────────────────────────────────────────────────
To: john@example.com
Subject: Re: Project Update
────────────────────────────────────────────────────────────

Body:
Hi John,

Thank you for the project update. I've reviewed the documents
and everything looks great. Let's schedule a meeting next week
to discuss the next steps.

Best regards

============================================================
```

The draft content is shown right in your terminal so you can:
- **Review immediately** - See exactly what the agent wrote
- **Verify accuracy** - Check recipient, subject, and body
- **Access easily** - Click the preview URL to edit and send in Gmail

Click the preview link to:
- Make any edits
- Send it manually
- Discard if not needed

Remember: The agent **never** sends emails automatically. You always review and send manually!


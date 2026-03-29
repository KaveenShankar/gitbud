#!/usr/bin/env node

/**
 * Quick Start Guide - Gemini API Integration
 * Copy and paste commands to set up
 */

console.log(`
╔════════════════════════════════════════════════════════════════╗
║                   GEMINI API SETUP - QUICK START               ║
╚════════════════════════════════════════════════════════════════╝

⚠️  SECURITY ALERT
═══════════════════════════════════════════════════════════════════
Your API key was exposed in chat. IMMEDIATE ACTION REQUIRED:

1. Go to: https://aistudio.google.com/app/apikey
2. Delete your exposed API key 
3. Create a NEW API key
4. Use the new key in the next steps


📋 SETUP CHECKLIST
═══════════════════════════════════════════════════════════════════

✓ Step 1: Install Dependencies (Already Done)
  $ npm install dotenv
  $ npm install @google/generative-ai

✓ Step 2: Create .env File
  Location: c:\\Users\\rames\\Documents\\Gitbud\\.env
  
  Create a file named ".env" with these contents:
  ─────────────────────────────────────────────
  GEMINI_API_KEY=paste_your_new_api_key_here
  NODE_ENV=development
  ─────────────────────────────────────────────

✓ Step 3: Add .env to .gitignore (Security)
  $ echo ".env" >> .gitignore
  
  This prevents accidental commits of sensitive data

✓ Step 4: Files Created
  • gemini.js              - Gemini wrapper functions
  • server.js              - Updated with Gemini route
  • .env.example           - Template for .env file
  • test-gemini.js         - Test script
  • GEMINI_SETUP.md        - Detailed setup docs


🚀 RUNNING THE SERVER
═══════════════════════════════════════════════════════════════════

1. Start the server:
   $ node server.js

   Expected output:
   ✓ Database module loaded
   ✓ Auth routes loaded
   ✓ Server running on http://localhost:3000

2. Test the API endpoint:
   $ curl -X POST http://localhost:3000/generate-notes \\
     -H "Content-Type: application/json" \\
     -d '{"text":"JavaScript is a programming language"}'

3. Expected success response:
   {
     "success": true,
     "data": {
       "structured_notes": "...",
       "missing_context": ["..."]
     }
   }


🧪 AUTOMATED TEST
═══════════════════════════════════════════════════════════════════

Run the included test script (while server is running):
  $ node test-gemini.js

This will:
  • Verify .env is configured
  • Test Gemini API connection
  • Show structured notes output
  • Display missing context detection


📚 API ENDPOINT REFERENCE
═══════════════════════════════════════════════════════════════════

Endpoint:  POST /generate-notes
Content-Type: application/json

Request body:
{
  "text": "Your raw notes here..."
}

Response:
{
  "success": true,
  "data": {
    "structured_notes": "Formatted and organized notes",
    "missing_context": ["Gap 1", "Gap 2", ...]
  }
}

Error responses:
{
  "success": false,
  "error": "Error message",
  "details": "Additional info"
}


🔧 INTEGRATING WITH FRONTEND
═══════════════════════════════════════════════════════════════════

In your notes.html frontend, when "Generate Notes" is clicked:

const response = await fetch('/generate-notes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: noteInput.value })
});

const result = await response.json();
if (result.success) {
  outputBox.innerHTML = result.data.structured_notes;
  contextBox.innerHTML = result.data.missing_context.join('<br>');
}


❓ TROUBLESHOOTING
═══════════════════════════════════════════════════════════════════

Error: "GEMINI_API_KEY not found"
  → Create .env file with your API key (see Step 2)

Error: "Cannot find module '@google/generative-ai'"
  → Run: npm install @google/generative-ai

Error: "Cannot find module 'dotenv'"
  → Run: npm install dotenv

Error: "API key not valid"
  → Your API key was exposed. Regenerate it from Google AI Studio

API returns 500 error
  → Check server.js logs in terminal
  → Verify your .env file syntax is correct


✅ SUCCESS INDICATORS
═══════════════════════════════════════════════════════════════════

Server startup shows:
  ✓ Database module loaded
  ✓ Auth routes loaded
  ✓ Server running on http://localhost:3000

API test returns:
  "success": true (not error)

Structured notes are properly formatted and readable


📖 FILE DOCUMENTATION
═══════════════════════════════════════════════════════════════════

gemini.js:
  - Initializes Google Generative AI client
  - generateNotes(text) function
  - Handles API requests and JSON parsing
  - Error handling with fallbacks

server.js (updated):
  - Loads .env configuration
  - Imports generateNotes function
  - POST /generate-notes route
  - Input validation
  - Error responses

.env:
  - Stores GEMINI_API_KEY (NEVER commit to GitHub)
  - Local environment variables only


═══════════════════════════════════════════════════════════════════
Need help? Check GEMINI_SETUP.md or test-gemini.js for examples
═══════════════════════════════════════════════════════════════════
`);

// Prompt user to follow steps
console.log('\n⏭️  Next Step: Create your .env file with the new API key\n');

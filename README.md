# AI Study Platform

## Setup

1. Install dependencies:
   ```bash
   cd client && npm install
   cd ../server && npm install
   ```

2. Set HuggingFace API key in `server/.env`

3. Start servers:
   ```bash
   # Terminal 1 - Backend
   cd server && npm start

   # Terminal 2 - Frontend
   cd client && npm run dev
   ```

4. Open http://localhost:5173

## Features

- Notes processing with AI
- Missing context detection
- Knowledge scoring
- Quiz generation
- Peer forum
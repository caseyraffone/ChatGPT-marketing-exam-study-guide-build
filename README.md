# Marketing exam prep web app

This project is a full-stack marketing exam prep app with:

- A hardcoded study guide that opens first
- A quiz generator powered by the OpenAI API through a backend proxy
- A single-page frontend served by Express

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   OPENAI_API_KEY=your_real_key_here
   OPENAI_MODEL=gpt-4.1-mini
   PORT=3000
   ```

3. Start the app:

   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## Deploy free on Render

1. Push this project to your GitHub repo.
2. In Render, choose **New +** then **Web Service**.
3. Connect your GitHub repo and select this project.
4. Use these settings:
   - Runtime: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Add an environment variable in Render:
   - Key: `OPENAI_API_KEY`
   - Value: your real OpenAI API key
6. Optional environment variable:
   - Key: `OPENAI_MODEL`
   - Value: `gpt-4.1-mini`
7. Deploy the service. Render will provide a public URL your classmates can open in Chrome without logging in.

## Notes

- The API key stays on the server and never reaches the browser.
- The study guide content is hardcoded in `public/app.js`.
- The quiz route lives at `POST /api/quiz`.
- The quiz route now calls OpenAI's API and requests structured JSON output for more reliable parsing.

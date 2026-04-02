# Marketing exam prep web app

This project is now a static study app that is easy to share with classmates.

It includes:

- A study guide that opens first
- Summary, flashcards, outline, and scenario modes
- A built-in quiz bank with topic filters, difficulty filters, scoring, explanations, and review
- No backend, no API key, and no login required

## Run locally

Open [index.html](./index.html) in Chrome, or use any simple local static server if you prefer.

## Publish with GitHub Pages

1. Push the repo to GitHub.
2. In the repository, open `Settings`.
3. Click `Pages`.
4. Under `Build and deployment`, choose:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/ (root)`
5. Click `Save`.
6. Wait about 1 to 3 minutes for GitHub Pages to publish the site.

Your site URL will look like:

`https://caseyraffone.github.io/ChatGPT-marketing-exam-study-guide-build/`

## Notes

- The study guide content and quiz bank live in `public/app.js`.
- The main page is `index.html`.
- The old Express files are still in the repo, but they are not needed for GitHub Pages.

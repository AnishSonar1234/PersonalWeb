# Profile Card

A responsive personal profile and AI twin chat built with vanilla HTML, CSS, JavaScript, Node.js and Express.

## Setup

1. Install Node.js 20 or newer.
2. From this folder, run `npm install`.
3. Copy `.env.example` to `.env`. Set `OPENAI_API_KEY` to your OpenAI API key for live chat. You can change `OPENAI_MODEL` to a model available to your API project. The default is `gpt-6-luna`.
4. Run `npm start` and open http://localhost:3000. Set `PORT` in `.env` to use another port.

Use `npm run dev` for Node's watch mode and `npm test` for the automated API and demo responder tests.

Open the app at the HTTP address printed by the server. Opening `public/index.html` directly as a file cannot run the API or load the JavaScript modules. If live chat fails, check the server terminal for an authentication, model, quota or connectivity hint. The widget provides a demo reply and retries live chat on the next message.

The included `lighthouse-report.json` records a local audit with 100 accessibility and 100 best practices scores. The interface was also checked at 320px, 768px and 1440px.

Without a key, chat uses a local keyword responder. After a successful visit, the service worker caches the public app and profile for offline use. Service workers require HTTPS or localhost. Live chat requires network access and an API key. The browser falls back to demo replies if the API fails.

## Features

- Responsive profile card with initials, animated skill meters, collapsible projects and accessible social links.
- One-time role typing animation, copy-email notification, downloadable vCard and a link to the included resume PDF.
- Light and dark themes that follow the system until a visitor saves a preference.
- Keyboard-accessible chat with suggested questions, timestamps, a typing indicator and clear control.
- Express chat endpoint with input validation, per-IP rate limiting and server-side OpenAI Responses API calls.
- Reduced-motion support and a mobile bottom sheet.

## Customize

Edit `profile.json` to update the public profile, skills, projects, experience, availability and social links. Restart the server after editing it. Replace the TODO values in `links` with your GitHub URL, LinkedIn URL and `mailto:` email address. Unconfigured links and copy-email stay inactive. The `_linkTodos` field records the remaining placeholders. All profile data is public through `/profile.json` and is sent to OpenAI for live chat. Do not add secrets to it. The API key stays on the server in `.env`, which Git ignores.

The resume is served from `public/VariableResume.pdf`. Replace that file to update the resume link. Copy email and vCard use the email and contact details in `profile.json`.

## How Codex was used

Codex planned and implemented the frontend, Express API, demo responder and automated tests, then checked the running app and corrected issues found during verification.

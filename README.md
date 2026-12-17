# StudentOS

[Open StudentOS](https://studentos-study-space.primloach256.chatgpt.site)

StudentOS helps learners turn a syllabus into a study plan. Add topics, track tasks and study time, review progress, and search your notes. The AI assistant can explain concepts and propose changes for you to confirm.

| Edition | Source | Sign-in | Storage |
| --- | --- | --- | --- |
| Local | `frontend/` and `backend/` | Local email and password | SQLite |
| Hosted | [`web/`](web/) | ChatGPT | Cloudflare D1 |

The two editions have separate accounts and data. GitHub stores the source. Pushing here does not publish a new hosted version.

## Hosted edition

Run `npm ci` and `npm run build` in `web/` to create the Worker bundle at `web/dist/server/index.js`. After building, run `node test-quota.mjs` from that directory with Node 24 or later to test account isolation and daily allowances using an in-memory database and a simulated provider.

The hosted app requires an authenticated Sites gateway and a D1 binding named `DB`. It trusts the gateway's identity headers. Do not expose the Worker directly to clients that can set these headers. The deployment-specific manifest is excluded from Git.

Cloud chat requires a server secret named `STUDENTOS_GROQ_KEY` and a positive integer `STUDENTOS_DAILY_REQUESTS` for the site-wide daily cap. Students get up to 10 messages per day while capacity remains. Limits reset at midnight India time. Note search and progress summaries work without a key. When personalized chat is enabled, messages and relevant study context go to Groq. Research queries go to OpenAlex.

## Local edition

StudentOS brings subjects, deadlines, a study calendar, syllabus progress, notes and research into one React and FastAPI workspace.

## Start on Windows

1. Clone the repository. Install Python 3.12 and Node.js 24 with npm.
2. Double-click **Start StudentOS.cmd**. The first run creates a local virtual environment and downloads the pinned Python packages. The launcher builds the frontend on first use.
3. Keep the terminal open. Visit http://127.0.0.1:8000 if the browser does not open. Select **First time here? Create an account**. Use an email-shaped login and a unique password of at least 10 characters. No email is sent and there is no password recovery.
4. Stop the server with Ctrl+C. If port 8000 is busy, set STUDENTOS_PORT to another port before starting.

## Try a complete workflow

- Open Syllabus and select **Add units or import a PDF**. Enter a subject name and an outline like the one below. An existing name appends units. Repeating an import appends another copy.

```text
Relational databases
Primary keys
Foreign keys

Queries
Joins
Aggregation
```

- For a text PDF, review the preview and save one course at a time. The parser favors specific syllabus layouts. Other layouts may need manual editing. Scanned images need OCR elsewhere. Use trusted PDFs under 10 MB and up to 100 pages.
- Open a subject in Syllabus, expand a unit and cycle topic status through Not Started, In Progress and Completed. Progress counts completed topics across all subjects.
- Add a task with a deadline, schedule a study session and check Analytics. Reminders appear on the dashboard when you open it. No background emails or system notifications are sent.
- Under AI Assistant → Study materials, attach a PDF or UTF-8 text file. Ask about a distinctive term. Local mode finds up to three passages by keyword overlap, or shows progress and pending tasks. It does not run an LLM. Only indexed text is saved. Clear chat separately if it contains excerpts.

## Optional API practice

Copy backend/.env.example to backend/.env and restart after editing. Supply a Groq key or set AI_PROVIDER=gemini and provide a Gemini key. Choose a model your provider supports. Research Hub uses OpenAlex and accepts OPENALEX_API_KEY. Providers may require a key, enforce quotas or charge for usage.

The browser calls /api/ai/chat on FastAPI. The backend reads keys and prepares the request. With personalization and a cloud key enabled, chat history, academic records and relevant notes may go to the selected provider. Research requests send queries to OpenAlex. Review proposed record changes before approving them. Each proposal covers one operation. Gemini topic lookups may need a follow-up message. Never share .env or the data folder.

## Data and scope

This is a loopback-only personal edition. It starts with fresh SQLite files in backend/data. It does not connect to or import the original PostgreSQL database. Stop the server before backing up the entire folder, including accounts.db and all student files. Passwords use salted scrypt. Data and chat history are readable by anyone with filesystem access. Sessions expire after seven days. Avoid simultaneous accounts in different tabs of one browser.

Keep this edition off the public internet. Public hosting would require additional work including HTTPS, abuse controls, recovery flows, upload hardening and managed backups.

## Development

From the project folder on Windows after first launch, use these PowerShell commands.

```powershell
.\.venv\Scripts\python.exe -B launch.py
.\.venv\Scripts\python.exe -B backend/test_workflow.py
```

The test uses temporary accounts and databases. The API reference is at http://127.0.0.1:8000/api/docs. The backend entry point is backend/main.py. Account isolation lives in database.py, the syllabus workflow in importer.py, and document retrieval in library.py.

For frontend edits, use npm ci and npm run build in frontend to replace the local build. For hot reload, run npm run dev there while the backend runs on port 8000. The Vite proxy forwards /api requests. Node 26 was used for development.

Optional local Docker commands build the frontend from source and a persistent volume.

```sh
docker build -t studentos .
docker run --rm -p 127.0.0.1:8000:8000 -v studentos-data:/data studentos
```


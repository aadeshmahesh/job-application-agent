# Job Application Agent — Client (React + Vite)

## Setup

1. Extract this into your project, as a sibling of your `src` (Express) folder:

```
job-application-agent/
├── src/           ← Express backend
├── client/        ← this folder
```

2. Install dependencies:

```bash
cd client
npm install
```

3. Confirm `.env` points at your running Express API (default is already set):

```
VITE_API_URL=http://localhost:3000
```

4. Run the dev server:

```bash
npm run dev
```

Open http://localhost:5173 — make sure your Express API is also running on port 3000 at the same time.

## Notes / things to revisit

- **Resume storage is in-memory on the backend** (not per-user, not persisted to Postgres yet, resets on server restart). Your `resume.service.js` needs a real `resumes` table (with `user_id`) to make this properly per-user and durable.
- **JWT still expires in 1 hour** server-side. The frontend session (via localStorage) will *look* logged in past that point, but API calls will start failing with 401 until you log in again. A refresh-token flow (discussed earlier) would fix this properly.
- **Backend expects `{ resume: "..." }`** on `POST /api/resume` — make sure `src/validators/resume.validator.js`, `src/services/resume.service.js`, and `src/controllers/resume.controller.js` match this shape.

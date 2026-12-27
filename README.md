# Mentor Room

## 1. Install
VS Code, Python 3.12, Node.js 22 LTS, Git, Microsoft Edge. VS Code extensions: Python, ESLint, Tailwind CSS IntelliSense.

## 2. Supabase (database and auth)
1. Create a free project at supabase.com and save the database password.
2. Authentication > Sign In / Providers > Email: turn off "Confirm email" while testing.
3. Copy the Project URL and the publishable (or anon) key. Never use the secret key.
4. Click Connect and copy the Session pooler string (port 5432). The direct string needs IPv6 and fails on Render.
Tables are created automatically on first backend start.

## 3. Run locally (two VS Code terminals, Windows)
Backend:

    cd backend
    py -3.12 -m venv venv
    .\venv\Scripts\python -m pip install -r requirements.txt
    copy .env.example .env      # then fill it in
    .\venv\Scripts\python -m uvicorn app.main:app --reload

Frontend:

    cd frontend
    npm.cmd install
    copy .env.local.example .env.local      # then fill it in
    npm.cmd run dev

macOS/Linux: use python3.12, venv/bin/python, cp and npm.

## 4. Test
Open http://localhost:3000 in Edge and create a mentor. In an InPrivate window create a student.
Mentor: Create session, Copy session ID. Student: paste it and Join.

## 5. Deploy
1. Create an empty GitHub repository, then from the project folder:

       git init
       git add .
       git commit -m "Mentor platform"
       git branch -M main
       git remote add origin https://github.com/YOUR_NAME/mentor-platform.git
       git push -u origin main

2. Render > New > Web Service > your repo. Root Directory `backend`, Runtime Python, Instance Free.
   Build: `pip install -r requirements.txt`
   Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   Environment: DATABASE_URL, SUPABASE_URL, SUPABASE_ANON_KEY, FRONTEND_ORIGIN, PYTHON_VERSION=3.12.10
3. Vercel > Add New > Project > your repo. Root Directory `frontend`.
   Environment: NEXT_PUBLIC_API_URL (the Render URL, https), NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY.
4. Set Render FRONTEND_ORIGIN to the exact Vercel URL (no trailing slash) and redeploy.
5. Supabase > Authentication > URL Configuration: set Site URL to the Vercel URL.

## Limits
- Render free sleeps after about 15 idle minutes; the first request can take about a minute.
- Supabase free projects pause after about a week of inactivity.
- Video uses STUN only. Some mobile or office networks also need a TURN server.
- Rooms are held in memory, so run one backend instance.

## Project structure
    backend/app/{api,core,models,schemas,services}   routes, config and auth, tables, payloads, logic
    backend/tests/                                   end-to-end flow test
    frontend/{app,components,hooks,lib,types}        pages, UI, room logic, API clients, types

Run the backend test from `backend`: `.\venv\Scripts\python tests\test_flow.py`

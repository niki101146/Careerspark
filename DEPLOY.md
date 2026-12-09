# Deploy CareerSpark on Render

This repo has a `render.yaml` Blueprint. One click creates three things:

| Render resource | What it is |
|---|---|
| `careerspark-db` | PostgreSQL database |
| `careerspark-api` | Django REST API (gunicorn) |
| `careerspark-web` | React site (static) |

## 1. Prepare the code (once)

1. Make sure the migrations are in the repo. They live in `backend/*/migrations/`. Generate them locally if you have not:
   ```powershell
   cd backend
   py manage.py makemigrations accounts jobs resumes aptitude
   py manage.py migrate
   ```
   Render runs `migrate`, but it can only apply migration files that you committed.
2. Install the new packages locally (they are in `requirements.txt`): `pip install -r requirements.txt`
3. Push everything to GitHub. `.gitignore` already keeps `.env`, `venv`, `node_modules` and `media` out of Git.
   ```powershell
   git init
   git add .
   git commit -m "CareerSpark"
   git branch -M main
   git remote add origin https://github.com/<your-name>/careerspark.git
   git push -u origin main
   ```
   `render.yaml` must be at the root of the repo, next to the `backend` and `frontend` folders.

## 2. Create everything on Render

1. Go to https://dashboard.render.com, then **New +, Blueprint**.
2. Connect your GitHub account, choose the repo, and click **Apply**.
3. Render asks for the values marked `sync: false`:
   - **VITE_API_URL**: the public URL of the API followed by `/api`, for example `https://careerspark-api.onrender.com/api`.
     Use the real URL shown on the `careerspark-api` service page. If that name was already taken, Render adds a suffix.
   - **DJANGO_SUPERUSER_USERNAME / EMAIL / PASSWORD** (optional): creates an admin login for `/admin`.
4. Wait for the first deploy. The API build runs migrations and loads the aptitude tests automatically.
5. Open the `careerspark-web` URL and sign up.

If `VITE_API_URL` was wrong, fix it in **careerspark-web, Environment**, then **Manual Deploy, Clear build cache & deploy**. Vite bakes this value in at build time, so a redeploy is needed.

## 3. Things to know

- **Free web services sleep** after a period without traffic. The first request afterwards can take a minute. The login page says so if it cannot reach the server.
- **Free databases are temporary.** Render's free Postgres has an expiry, and the terms change over time. Check the current limits on the Render pricing page and upgrade before you rely on the data.
- **Uploaded resumes do not survive on the free plan.** The server's disk is wiped on every restart and deploy, so files in `media/` disappear (the database rows stay, the files are gone). Two ways to fix it:
  1. Upgrade the API to a paid instance, add a Render Disk and set `MEDIA_ROOT=/var/data/media` (the commented block in `render.yaml` shows how).
  2. Store files in cloud storage such as Cloudinary or S3. This is the better long-term choice and I can add it.
- **Resume links are public to anyone who has the exact URL.** Fine for a demo; before real users, move to private downloads.
- Demo accounts are **not** created on production, only the aptitude tests.

## 4. Updating the site

Push to GitHub. Render redeploys automatically. If you change models, run `makemigrations` locally and commit the new migration files first.

## 5. Troubleshooting

| Problem | Fix |
|---|---|
| Site loads but login says it cannot reach the server | Check `VITE_API_URL` (must end with `/api`, https), then redeploy the site. Open `<api-url>/api/health/` in the browser to wake and test the API. |
| `DisallowedHost` in API logs | Add your API hostname to `ALLOWED_HOSTS` env var on the API service. |
| Page refresh shows "Not Found" | The rewrite rule is missing. In the static site's **Redirects/Rewrites**, add source `/*`, destination `/index.html`, action Rewrite. |
| Build fails on `psycopg2` | Keep `PYTHON_VERSION=3.12.7` in the API environment. |
| Admin page has no styling | Check that the build ran `collectstatic` (it is in `build.sh`). |

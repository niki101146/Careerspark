# CareerSpark — Job & Internship Portal

A platform connecting students, job seekers and companies.
Stack: **React (Vite)** · **Django + Django REST Framework** · **Python** · **PostgreSQL** · JWT auth.

## Features
- Two roles: Student / Job seeker and Company
- Profile: headline, location, about, links, preferences, resume upload, profile-strength bar; company profile
- Applying requires a resume (upload or use the one saved on the profile); companies can open it
- Resume builder: 8 templates, photo upload, live preview, print / save as PDF
- Fully responsive, mobile-first: hamburger menu, one floating bottom bar, tables that turn into cards, red notification dots (new interviews for candidates, new applicants for companies)
- 17 aptitude tests (quantitative, reasoning, verbal, technical, programming with code snippets) with one-question-at-a-time runner, timer, palette and answer review
- Jobs: save jobs with a star (Saved jobs page and menu item), skill tags highlighted when you already have them, match %
- Interviews: add to calendar (.ics), join link
- Job recommendations (ranked by skill match with profile + resume)
- Online applications with cover letter, status tracking (applied → hired)
- Interview scheduling (company schedules, candidate sees it)
- Aptitude tests with timer, scoring and answer review
- Dashboard with application trend, status funnel and upcoming interviews

## 1. Database
```sql
CREATE DATABASE careerspark;
```

## 2. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows   (Linux/Mac: source venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env         # then edit DB_PASSWORD (Linux/Mac: cp)
python manage.py makemigrations accounts jobs resumes aptitude
python manage.py migrate
python manage.py seed_demo     # demo users, jobs and aptitude tests (safe to run again; it only adds what is missing)
python manage.py createsuperuser   # optional, for /admin
python manage.py runserver
```
API runs at http://localhost:8000/api/

## 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Demo logins (after `seed_demo`), password `demo12345`
| Username | Role |
|---|---|
| student | Job seeker |
| techwave | Company |
| greenleaf | Company |

## API overview
| Endpoint | Purpose |
|---|---|
| POST /api/auth/register/, /login/ | Sign up / JWT login |
| GET/PATCH /api/auth/me/ | Profile |
| GET /api/jobs/?search=&type= | Browse jobs |
| GET /api/jobs/recommended/ | Skill-matched jobs |
| POST /api/jobs/ | Company posts a job |
| GET/POST /api/applications/ | List / apply |
| PATCH /api/applications/{id}/ | Company updates status |
| GET/POST /api/interviews/ | List / schedule |
| GET/PUT /api/resume/ | Resume builder data |
| GET /api/tests/, POST /api/tests/{id}/submit/ | Aptitude tests |
| GET /api/dashboard/ | Dashboard stats |

## Ideas to extend
Email notifications, resume PDF export on the server, company logos, admin analytics, deploy on Render/Vercel.

## Deploy
See `DEPLOY.md` for Render (Blueprint in `render.yaml`).

# Prescription writer (MERN)

Doctors sign up, save their clinic details once, then write, edit, search and print prescriptions.
Stack: MongoDB + Mongoose, Express, React (Vite), Node. Auth is JWT with bcrypt-hashed passwords.

## Run it
Needs Node 18+ and a MongoDB (local or Atlas).

```bash
# 1. API
cd server && cp .env.example .env     # set MONGO_URI and a long random JWT_SECRET
npm install && npm run dev            # http://localhost:5000

# 2. Web app (new terminal)
cd client && npm install && npm run dev   # http://localhost:5173 (proxies /api to :5000)
```

## API
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | returns `{ token, user }` |
| GET / PUT | /api/me | doctor and clinic profile |
| GET / POST | /api/prescriptions?q= | list (search by patient name) or create |
| GET / PUT / DELETE | /api/prescriptions/:id | one prescription (owner only) |

## Before real clinical use
This is a drafting aid: it does not check doses or interactions, and a licensed practitioner must review and sign every prescription. Add HTTPS, rate limiting, audit logs and backups, and check local rules on storing patient data and on electronic prescriptions.
# Prescription-Writer

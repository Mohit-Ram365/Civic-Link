# UrbanPulse AI

AI Powered Urban Intelligence & Civic Infrastructure Management Platform.

## Demo Accounts

Demo login credentials are stored **only** in the git-ignored `.env` file — they are never hardcoded in source code. Copy `.env.example` to `.env` and fill in your own values.

| Role | Variables |
| ---- | --------- |
| Government | `DEMO_GOVERNMENT_EMAIL` / `DEMO_GOVERNMENT_PASSWORD` |
| Municipality | email `{name}@{DEMO_EMAIL_DOMAIN}` / `DEMO_MUNICIPALITY_PASSWORD` |
| Worker | `{name}@{DEMO_EMAIL_DOMAIN}` / `DEMO_WORKER_PASSWORD` |
| Citizen | `DEMO_CITIZEN_PASSWORD` (register an account directly) |

The seed scripts read municipality/worker/citizen account details from `.env` as well:

## Run Locally

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000/login`.

If `prisma db push` fails in a restricted local environment, generate and execute the schema SQL instead:

```bash
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > /tmp/urbanpulse_schema.sql
npx prisma db execute --schema prisma/schema.prisma --file /tmp/urbanpulse_schema.sql
npm run db:seed
```

The Groq integration reads `GROQ_API_KEY` from `.env`. If the API is unavailable or no image is sent, the app uses a deterministic local AI fallback so the hackathon demo remains functional.

## What Is Included

- Next.js App Router with TypeScript and Tailwind CSS
- SQLite database with Prisma schema and seed data
- Role dashboards for Citizen, Municipality, Worker, and Government
- AI complaint analysis endpoint using Groq API from environment variables
- Priority queue engine based on severity, sensitive location, duplicate reports, safety risk, age, and officer override
- Duplicate detection within 100 meters for matching issue type
- AI repair verification endpoint
- Government analytics with dynamic Recharts chart switching
- Premium responsive dashboard UI inspired by the supplied system flowchart

# Teacher Assessment CRM

AI-powered grading platform for teachers.

## Prerequisites
- Node.js v18+
- PostgreSQL
- Redis

## Project Structure
```
Teacher-crm/
├── client/   → React + Tailwind frontend
└── server/   → Node.js + Express backend
```

## Setup Instructions

### 1. Clone the repo
git clone <repo-url>
cd Teacher-crm

### 2. Setup the server
cd server
npm install
cp .env.example .env
# Fill in your values in .env
node index.js

### 3. Setup the client
cd ../client
npm install --legacy-peer-deps
npm run dev

## Running the App
- Frontend runs on: http://localhost:5173
- Backend runs on:  http://localhost:3001

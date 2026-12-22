# Budget Tracker

Track every rupee. Add and filter your transactions, set spending limits per category, and get warned before you overspend.

A React + TypeScript frontend talking to a FastAPI REST API, with data in PostgreSQL.

## Features

**Transactions**
- Add income and expenses with a date, category, payment method, repeat option, notes and a receipt
- Filter the list, page through it, and export it to CSV
- See what you've spent so far this month

**Budgets**
- Set a weekly, monthly, quarterly or yearly limit per category
- Progress bars show what's spent and what's left in the current period
- Pick the alert level (for example 80% of the limit) at which a budget is flagged as near its limit
- Optionally roll unused money into the next period
- Add your own categories and alert levels straight from the form

**Coming soon:** Dashboard, Reports, Settings and CSV import.

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, Redux Toolkit (RTK Query), Oxlint |
| Backend | Python, FastAPI, SQLAlchemy 2, Pydantic 2, Uvicorn |
| Database | PostgreSQL |

## Project structure

```
budget-tracker/
├── backend/
│   ├── Main.py              # App setup: CORS, error handlers, routers
│   ├── database.py          # Database connection and session
│   ├── database_models.py   # Tables (SQLAlchemy)
│   ├── models.py            # Request and response shapes (Pydantic)
│   ├── routers/             # One file of endpoints per feature
│   └── requirements.txt
└── frontend/
    └── src/
        ├── app/             # Routing
        ├── components/      # Shared layout, UI controls and icons
        ├── pages/           # One folder per page (transactions, budgets)
        ├── services/        # API calls (RTK Query)
        ├── store/           # Redux store
        ├── types/           # Shared TypeScript types
        └── lib/             # Helpers: dates, money, formatting, CSV
```

## Getting started

### What you need

- Python 3.12 or later
- Node.js 20 or later
- PostgreSQL, running on `localhost:5432`

### 1. Create the database

```bash
createdb -U postgres expense
```

The backend connects as the `postgres` user to a database named `expense`. To use something else, change `DATABASE_URL` in [backend/database.py](backend/database.py).

The tables are created automatically the first time the API starts.

### 2. Start the backend

```bash
cd backend
python3 -m venv myenv
source myenv/bin/activate        # Windows: myenv\Scripts\activate
pip install -r requirements.txt
uvicorn Main:app --reload
```

The API runs at http://127.0.0.1:8000. Interactive docs are at http://127.0.0.1:8000/docs.

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173.

## Configuration

| Variable | Where | Default | What it does |
|---|---|---|---|
| `VITE_API_BASE_URL` | `frontend/.env` | `http://127.0.0.1:8000` | Address of the backend API |
| `DATABASE_URL` | `backend/database.py` | `postgresql+psycopg2://postgres@localhost:5432/expense` | PostgreSQL connection |

The backend only accepts browser requests from `http://localhost:5173` and `http://127.0.0.1:5173`. If you run the frontend somewhere else, add its address to `allow_origins` in [backend/Main.py](backend/Main.py).

## API

| Method | Path | What it does |
|---|---|---|
| GET | `/transactions` | List transactions |
| POST | `/transaction` | Add a transaction |
| GET | `/budgets` | List budgets |
| POST | `/budget` | Add a budget (one per category and period) |
| GET | `/categories` | List categories |
| POST | `/category` | Add a category (names are unique, ignoring case) |
| GET | `/alerts` | List alert levels, lowest first |
| POST | `/alert` | Add an alert level, a whole percentage from 1 to 100 |

Every response has the same shape:

```json
{
  "status": "success",
  "message": "Budgets fetched successfully",
  "isError": false,
  "data": []
}
```

Errors use the same shape with `"isError": true`:
- **409:** the item already exists, such as a duplicate category.
- **422:** the request has invalid fields. `data` lists each field and what's wrong with it.

## Scripts

Run these from `frontend/`:

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with Oxlint |

## Sample data

[frontend/public/examples/transactions-example.csv](frontend/public/examples/transactions-example.csv) shows the CSV format planned for importing transactions (`date,description,amount`, with expenses as negative amounts).

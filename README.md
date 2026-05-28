# Cooking Recipe DBMS

A simple MySQL-backed cooking recipe project with an HTML/CSS frontend and a Python backend.

## Project structure

- `backend/` - Python/Flask backend
- `backend/app.py` - Flask app entry point
- `backend/db.py` - MySQL connection helper
- `backend/requirements.txt` - Python dependency list
- `backend/init.sql` - MySQL script to create the recipe database and table
- `frontend/` - HTML, CSS, and JavaScript for the app UI

## Setup

### 1. Install Python dependencies

```powershell
cd a:\projects\DBMS\backend
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Configure MySQL

- Make sure MySQL is installed and running.
- Run the SQL script in `backend/init.sql` using MySQL Workbench or the CLI.
- Create a `.env` file in `backend/` from `.env.example` and set your MySQL credentials.

### 3. Start the backend

```powershell
cd a:\projects\DBMS\backend
venv\Scripts\Activate.ps1
python app.py
```

### 4. Open the app

Visit:

```text
http://localhost:4000
```

## How it works

- The frontend form sends recipe data to `POST /api/recipes`.
- The backend stores recipe records in MySQL.
- Recipe list loads from `GET /api/recipes` and displays in the browser.
- The app now supports full CRUD:
  - Create with `POST /api/recipes`
  - Read with `GET /api/recipes`
  - Update with `PUT /api/recipes/:id`
  - Delete with `DELETE /api/recipes/:id`

## Recipe table schema

- `id` - primary key
- `name` - recipe name
- `category` - recipe category
- `ingredients` - ingredient list
- `instructions` - cooking instructions
- `created_at` - creation timestamp

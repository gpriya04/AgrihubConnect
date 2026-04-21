# Backend Setup Instructions (PostgreSQL & Node.js)

This project has been set up with a `server` directory containing the backend code to connect to a PostgreSQL database.

## Prerequisites

1.  **Install Node.js**: Ensure you have Node.js installed on your machine.
2.  **Install PostgreSQL**: Download and install PostgreSQL from [postgresql.org](https://www.postgresql.org/download/).
    *   During installation, you will be asked to set a password for the default `postgres` user. Remember this password!

## Step-by-Step Backend Setup

### 1. Database Setup (pgAdmin or psql)

1.  Open **pgAdmin** (installed with Postgres) or your terminal (`psql`).
2.  Connect to your local Postgres server.
3.  Create a new database named `agrihub`:
    ```sql
    CREATE DATABASE agrihub;
    ```
4.  Run the schema creation script found in `server/database.sql` to create the tables (`users`, `products`, `orders`, etc.). You can copy-paste the content into the Query Tool in pgAdmin.

### 2. Configure Environment Variables

1.  Navigate to the `server` folder: `cd server`
2.  Create a create a `.env` file (copy from `.env.example`):
    ```bash
    cp .env.example .env
    ```
3.  Open `.env` and fill in your actual Postgres credentials:
    ```env
    DB_USER=postgres
    DB_PASSWORD=your_postgres_password  <-- REPLACE THIS
    DB_HOST=localhost
    DB_PORT=5432
    DB_NAME=agrihub
    ```

### 3. Install Dependencies & Run Server

1.  Open a terminal in the root project folder.
2.  Navigate to the `server` folder:
    ```bash
    cd server
    ```
3.  Install the required packages:
    ```bash
    npm install
    ```
4.  Start the server:
    ```bash
    npm run dev
    ```
5.  If successful, you should see: `Server running on port 5000`.

## Connecting Frontend to Backend

Currently, the frontend uses `localStorage` (mock database). To fully integrate:

1.  Update `package.json` in the root folder to proxy API requests to port 5000 if needed, or use full URLs (e.g., `http://localhost:5000/users`).
2.  Modify `src/contexts/StoreContext.tsx` or `AuthContext.tsx` to fetch data from the API instead of local state.
    *   Example: Replace `setUsers([...])` with a `fetch('/users', { method: 'POST', body: ... })` call.

## Troubleshooting

-   **Connection Refused**: Ensure Postgres service is running in Windows Services.
-   **Password Auth Failed**: Double-check the `DB_PASSWORD` in `.env`.

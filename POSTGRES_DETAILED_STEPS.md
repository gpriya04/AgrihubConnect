# 🔧 Detailed PostgreSQL Setup Guide - Step by Step

## 📌 Method 1: Using pgAdmin (Recommended for Beginners)

### STEP 1: Open pgAdmin

1. Click the **Windows Start Menu**
2. Type `pgAdmin` in the search bar
3. Click on **pgAdmin 4**
4. A browser window will open with pgAdmin interface
5. You'll see a server tree on the left side

### STEP 2: Connect to PostgreSQL Server

1. In the left sidebar, you'll see **Servers**
2. Click the **▶** arrow next to "Servers" to expand it
3. You'll see **PostgreSQL 15** (or your version number)
4. Click on it
5. A password dialog will pop up asking for the password you set during PostgreSQL installation
6. Enter your password and check "Save password" (optional)
7. Click **OK**

### STEP 3: Create the Database

1. After connecting, you'll see an expanded tree with:
   - Databases
   - Login/Group Roles
   - Tablespaces
2. **Right-click on "Databases"**
3. Select **Create** → **Database...**
4. A dialog box will appear
5. In the **"Database"** field, type: `agrihub`
6. Leave all other settings as default
7. Click **Save** button at the bottom right

**✅ You should now see "agrihub" in the list of databases!**

### STEP 4: Open Query Tool

1. In the left sidebar, expand **Databases**
2. Click on **agrihub** (the database you just created)
3. You'll see it has folders like Schemas, Extensions, etc.
4. At the top menu, click **Tools** → **Query Tool**
5. A new tab will open with an empty query editor

### STEP 5: Load and Run the Schema Script

**Option A: Copy-Paste (Easier)**
1. Open the file `server/database.sql` in your text editor (VS Code, Notepad++)
2. Select ALL the content (Ctrl+A)
3. Copy it (Ctrl+C)
4. Go back to pgAdmin's Query Tool
5. Paste the content (Ctrl+V) into the query editor
6. Click the **Execute/Run** button (▶️ icon) OR press **F5**
7. You'll see output messages at the bottom - each "CREATE TABLE" should say "Query returned successfully"

**Option B: Load File (Alternative)**
1. In the Query Tool, click **File** menu (top left)
2. Click **Open File**
3. Navigate to your project folder:
   ```
   C:\Users\gpriy\Downloads\village-produce-path-main\server\database.sql
   ```
4. Click **Open**
5. The script will load into the editor
6. Click the **Execute/Run** button (▶️) OR press **F5**

**⚠️ Important:** If you see errors like "database agrihub already exists", that's okay! Just skip that line and run the rest.

### STEP 6: Verify Tables Were Created

1. In the same Query Tool, clear the editor (Ctrl+A, then Delete)
2. Type or paste this query:
   ```sql
   SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public'
   ORDER BY table_name;
   ```
3. Click **Execute/Run** (▶️) OR press **F5**
4. At the bottom in the **"Data Output"** tab, you should see all 12 tables:
   - buyers
   - delivery_assignments
   - demand_forecasts
   - earnings
   - farmers
   - hubs
   - inventory
   - notifications
   - order_items
   - orders
   - products
   - users

**✅ Success! Your database is ready!**

---

## 📌 Method 2: Using Command Line (psql)

### STEP 1: Open PostgreSQL Terminal

**Option A: Find psql in Start Menu**
1. Click Windows Start Menu
2. Type `psql` or `SQL Shell`
3. Click on **SQL Shell (psql)**

**Option B: Use PowerShell/CMD**
1. Press `Win + R`
2. Type `cmd` or `powershell`
3. Press Enter
4. Navigate to PostgreSQL bin folder (usually):
   ```bash
   cd "C:\Program Files\PostgreSQL\15\bin"
   ```

### STEP 2: Connect to PostgreSQL

When SQL Shell opens, it will ask you:
```
Server [localhost]:
```
Press **Enter** (accept default)

```
Database [postgres]:
```
Press **Enter** (accept default)

```
Port [5432]:
```
Press **Enter** (accept default)

```
Username [postgres]:
```
Press **Enter** (accept default)

```
Password for user postgres:
```
Type your PostgreSQL password and press **Enter**
(Note: you won't see anything while typing - that's normal!)

You should see:
```
postgres=#
```

### STEP 3: Create the Database

Type this command and press Enter:
```sql
CREATE DATABASE agrihub;
```

You should see:
```
CREATE DATABASE
```

Connect to the new database:
```sql
\c agrihub
```

You should see:
```
You are now connected to database "agrihub" as user "postgres".
agrihub=#
```

### STEP 4: Run the Schema Script

Navigate to your project folder (replace with your actual path):
```bash
\i 'C:/Users/gpriy/Downloads/village-produce-path-main/server/database.sql'
```

**⚠️ Important Notes:**
- Use **forward slashes** `/` even on Windows
- Use **single quotes** `'...'`
- If the path has spaces, keep it in quotes

You'll see multiple "CREATE TABLE" messages scrolling by.

### STEP 5: Verify Tables

Type this query:
```sql
\dt
```

This will list all tables. You should see all 12 tables!

To exit psql:
```sql
\q
```

---

## 🎯 Quick Troubleshooting

### ❌ "psql is not recognized as a command"
**Solution:** Add PostgreSQL to PATH or use the full path:
```
"C:\Program Files\PostgreSQL\15\bin\psql" -U postgres
```

### ❌ "password authentication failed"
**Solution:** You're entering the wrong password. Try the password you set during PostgreSQL installation.

### ❌ "database agrihub already exists"
**Solution:** You already created it! Skip to connecting:
```sql
\c agrihub  -- in psql
```
OR in pgAdmin, just select the agrihub database and continue.

### ❌ Tables not showing up
**Solution:** Make sure you:
1. Can see "CREATE TABLE" messages in the output
2. Are connected to the `agrihub` database (not `postgres`)
3. Refresh the database tree in pgAdmin (right-click → Refresh)

---

## ✅ Next Steps

Once you see all 12 tables, proceed to configure the server:

1. Navigate to server folder:
   ```bash
   cd server
   ```

2. Create `.env` file:
   ```bash
   copy .env.example .env
   ```

3. Edit `.env` and add your password

4. Run:
   ```bash
   npm install
   npm run dev
   ```

**Need help with any step? Let me know which step you're stuck on!**

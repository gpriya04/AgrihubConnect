# PostgreSQL Setup Guide for AgriHub

## ✅ What We Have Created

I've updated your `database.sql` file with a **complete schema** that matches your application needs:

### Tables Created:
1. **users** - All platform users (farmers, buyers, coordinators, admin)
2. **hubs** - Village collection centers  
3. **farmers** - Farmer-specific details
4. **buyers** - Buyer-specific details
5. **products** - Agricultural products listings
6. **inventory** - Stock tracking
7. **orders** - Order records
8. **order_items** - Products in each order
9. **delivery_assignments** - Delivery tracking
10. **notifications** - User notifications
11. **demand_forecasts** - Analytics data
12. **earnings** - Farmer payment tracking

---

## 🔧 What You Need to Do

### STEP 1: Open PostgreSQL (pgAdmin or psql)

**Option A: Using pgAdmin (GUI)**
1. Open **pgAdmin** from your Start menu
2. Enter your PostgreSQL password when prompted
3. Right-click "Databases" → "Create" → "Database"
4. Name it: `agrihub`
5. Click "Save"

**Option B: Using psql (Command Line)**
1. Open Command Prompt or PowerShell
2. Run: `psql -U postgres`
3. Enter your password
4. Create database: `CREATE DATABASE agrihub;`

---

### STEP 2: Run the Schema Script

**Using pgAdmin:**
1. In pgAdmin, expand "Databases" → Click on "agrihub"
2. Click **Tools** → **Query Tool**
3. Open the file: `server/database.sql` (use File → Open)
4. Click the **Execute/Run** button (▶️ icon)
5. You should see "Query returned successfully" for each table

**Using psql:**
```bash
psql -U postgres -d agrihub -f server/database.sql
```

---

### STEP 3: Verify Tables Were Created

Run this query to check:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

You should see all 12 tables listed!

---

### STEP 4: Configure Your Server

1. Navigate to the `server` folder:
   ```bash
   cd server
   ```

2. Copy the environment template:
   ```bash
   copy .env.example .env
   ```
   (On Mac/Linux: `cp .env.example .env`)

3. Open `.env` and update your password:
   ```env
   DB_USER=postgres
   DB_PASSWORD=YOUR_ACTUAL_PASSWORD_HERE  ⬅️ CHANGE THIS
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=agrihub
   PORT=5000
   ```

---

### STEP 5: Install Dependencies & Run Server

```bash
npm install
npm run dev
```

If successful, you should see:
```
Server running on port 5000
```

---

## 🧪 Test the Connection

Once the server is running, you can test it by visiting:
- http://localhost:5000/users (should return an empty array `[]`)
- http://localhost:5000/products (should return an empty array `[]`)

---

## ⚠️ Common Issues

**Problem: "password authentication failed"**
- Solution: Double-check `DB_PASSWORD` in `.env` matches your PostgreSQL password

**Problem: "database agrihub does not exist"**
- Solution: Run `CREATE DATABASE agrihub;` in PostgreSQL first

**Problem: "relation users does not exist"**
- Solution: Run the `database.sql` script in the agrihub database

---

## 📌 What's Next?

After the server is running, we can:
1. **Connect the frontend** to use the API instead of localStorage
2. **Add authentication** with password hashing (bcrypt)
3. **Create API routes** for all CRUD operations
4. **Test with real data** instead of mock data

Let me know once your server is running successfully!

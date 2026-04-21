# 🚨 Fixing "Relation Does Not Exist" Error

## What Happened?

The error `relation "notifications" does not exist` means the `notifications` table wasn't created. This usually happens because:

1. ❌ Only part of the script ran
2. ❌ There was an error earlier that stopped execution
3. ❌ You're connected to the wrong database

---

## ✅ SOLUTION: Start Fresh

Follow these steps **IN ORDER**:

### STEP 1: Check What Tables Exist

In pgAdmin's Query Tool (while connected to `agrihub` database):

1. Run this query:
   ```sql
   SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
   ```

2. **What to look for:**
   - If you see **0 tables** → Good! Skip to Step 3
   - If you see **some tables but not all 12** → Continue to Step 2
   - If you see **all 12 tables** → You're actually fine! Check if you're connected to the right database

---

### STEP 2: Clean Up Partial Tables (If Needed)

If you have some tables but not all, we need to start fresh.

**In pgAdmin Query Tool:**

1. Open the file: `server/cleanup_tables.sql`
   - Or copy-paste this:
   ```sql
   DROP TABLE IF EXISTS earnings CASCADE;
   DROP TABLE IF EXISTS demand_forecasts CASCADE;
   DROP TABLE IF EXISTS notifications CASCADE;
   DROP TABLE IF EXISTS delivery_assignments CASCADE;
   DROP TABLE IF EXISTS order_items CASCADE;
   DROP TABLE IF EXISTS orders CASCADE;
   DROP TABLE IF EXISTS inventory CASCADE;
   DROP TABLE IF EXISTS products CASCADE;
   DROP TABLE IF EXISTS buyers CASCADE;
   DROP TABLE IF EXISTS farmers CASCADE;
   DROP TABLE IF EXISTS hubs CASCADE;
   DROP TABLE IF EXISTS users CASCADE;
   ```

2. Click **Execute (▶️)**

3. You should see "DROP TABLE" messages for each one

---

### STEP 3: Create All Tables (Fresh Start)

Now let's create everything properly:

**🎯 IMPORTANT - Do This Carefully:**

1. **Make sure you're connected to the `agrihub` database**
   - Look at the top of pgAdmin - it should say "agrihub" not "postgres"
   - If it says "postgres", disconnect and reconnect to "agrihub"

2. **Clear the Query Tool** (Ctrl+A, then Delete)

3. **Open `server/database.sql`**:
   - Click **File → Open**
   - Navigate to: `C:\Users\gpriy\Downloads\village-produce-path-main\server\database.sql`
   - Click **Open**

4. **REMOVE THE FIRST LINE** (if it exists):
   ```sql
   -- Remove this line if it's there:
   CREATE DATABASE agrihub;
   ```
   The database already exists, so this will cause an error.

5. **Run the ENTIRE script**:
   - Make sure you can see ALL the code loaded in the editor
   - Click **Execute (▶️)** OR press **F5**
   - Scroll up and down in the output - you should see:
     - ✅ CREATE TABLE (for each of the 12 tables)
     - ✅ CREATE INDEX (several times)

---

### STEP 4: Verify Everything is Created

Run this verification:

```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

**✅ You should see exactly 12 tables:**
1. buyers
2. delivery_assignments
3. demand_forecasts
4. earnings
5. farmers
6. hubs
7. inventory
8. notifications
9. order_items
10. orders
11. products
12. users

---

## 🔍 Still Having Issues?

### Check #1: Are you in the right database?

In pgAdmin, look at the connection info at the very top. It should show:
```
agrihub@localhost
```

NOT:
```
postgres@localhost
```

**To switch databases:**
1. Close the Query Tool
2. In the left sidebar, click on **agrihub** (under Databases)
3. Open Tools → Query Tool again

---

### Check #2: Look for errors in the output

After running `database.sql`:
1. Look at the **Messages** tab at the bottom
2. Scroll up to see all messages
3. Look for any lines that say **ERROR**

**Common errors and fixes:**

❌ **"database agrihub already exists"**
- ✅ This is OK! Just ignore this line and continue

❌ **"relation ___ already exists"**
- ✅ Run the cleanup script from Step 2 first

❌ **"syntax error"**
- ✅ Make sure you loaded the ENTIRE file, not just part of it

---

## 📞 Need Help?

Tell me:
1. How many tables do you see when you run the verification query?
2. Do you see any ERROR messages in the output?
3. Which database name is shown at the top of pgAdmin?

I'll help you fix it!

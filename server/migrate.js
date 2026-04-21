const pool = require('./db');

async function migrate() {
    const client = await pool.connect();
    try {
        console.log("Starting database migration...");

        // 1. Farmers Table
        console.log("Updating 'farmers' table...");
        await client.query(`
            ALTER TABLE farmers 
            ADD COLUMN IF NOT EXISTS aadhaar_id VARCHAR(50),
            ADD COLUMN IF NOT EXISTS panchayat VARCHAR(255),
            ADD COLUMN IF NOT EXISTS taluk VARCHAR(255),
            ADD COLUMN IF NOT EXISTS farming_type VARCHAR(50),
            ADD COLUMN IF NOT EXISTS harvest_frequency VARCHAR(50),
            ADD COLUMN IF NOT EXISTS expected_yield VARCHAR(100),
            ADD COLUMN IF NOT EXISTS has_storage BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS bank_account_number VARCHAR(100),
            ADD COLUMN IF NOT EXISTS upi_id VARCHAR(100);
        `);

        // 2. Buyers Table
        console.log("Updating 'buyers' table...");
        await client.query(`
            ALTER TABLE buyers 
            ADD COLUMN IF NOT EXISTS buyer_type VARCHAR(50),
            ADD COLUMN IF NOT EXISTS contact_person VARCHAR(255),
            ADD COLUMN IF NOT EXISTS avg_order_size VARCHAR(100),
            ADD COLUMN IF NOT EXISTS purchase_frequency VARCHAR(50),
            ADD COLUMN IF NOT EXISTS is_bulk_buyer BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS payment_preference VARCHAR(50),
            ADD COLUMN IF NOT EXISTS invoice_required BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS preferred_slots TEXT[],
            ADD COLUMN IF NOT EXISTS preferred_categories TEXT[];
        `);

        // 3. Hubs Table
        console.log("Updating 'hubs' table...");
        await client.query(`
            ALTER TABLE hubs 
            ADD COLUMN IF NOT EXISTS coordinator_user_id INTEGER REFERENCES users(id),
            ADD COLUMN IF NOT EXISTS storage_capacity DECIMAL(10, 2),
            ADD COLUMN IF NOT EXISTS cold_storage BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS operating_hours VARCHAR(100),
            ADD COLUMN IF NOT EXISTS govt_id VARCHAR(100),
            ADD COLUMN IF NOT EXISTS vehicle_types TEXT[],
            ADD COLUMN IF NOT EXISTS villages_covered TEXT[];
        `);

        console.log("✅ Migration completed successfully!");
    } catch (err) {
        console.error("❌ Migration failed:", err.message);
    } finally {
        client.release();
        pool.end();
    }
}

migrate();

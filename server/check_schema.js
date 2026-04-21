const pool = require('./db');

async function checkSchema() {
    console.log("Checking database schema...");

    const tables = {
        farmers: [
            'aadhaar_id', 'panchayat', 'taluk', 'farming_type',
            'harvest_frequency', 'expected_yield', 'has_storage',
            'bank_account_number', 'upi_id'
        ],
        buyers: [
            'buyer_type', 'contact_person', 'preferred_slots',
            'preferred_categories', 'avg_order_size', 'purchase_frequency',
            'is_bulk_buyer', 'payment_preference', 'invoice_required'
        ],
        hubs: [
            'storage_capacity', 'cold_storage', 'operating_hours',
            'vehicle_types', 'govt_id', 'villages_covered', 'coordinator_user_id'
        ]
    };

    const client = await pool.connect();

    try {
        for (const [table, columns] of Object.entries(tables)) {
            console.log(`\nChecking table: ${table}`);
            const query = `
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name = $1;
            `;
            const res = await client.query(query, [table]);
            const existingColumns = res.rows.map(r => r.column_name);

            const missing = columns.filter(col => !existingColumns.includes(col));

            if (missing.length > 0) {
                console.error(`❌ MISSING COLUMNS in ${table}:`);
                missing.forEach(col => console.error(`   - ${col}`));
            } else {
                console.log(`✅ All required columns present in ${table}`);
            }
        }
    } catch (err) {
        console.error("Error checking schema:", err);
    } finally {
        client.release();
        pool.end();
    }
}

checkSchema();

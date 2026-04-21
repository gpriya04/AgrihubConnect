const express = require("express");
const app = express();
const cors = require("cors");
const pool = require("./db");

// Middleware
app.use(cors());
app.use(express.json()); // Allow JSON body parsing

// Routes

// 1. Register User & Profile
app.post("/register", async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const {
            // User Data
            name, email, password, phone, role,
            // Common Location
            address, city, state, pincode, district, village, latitude, longitude,
            // Farmer Data
            farmName, farmSize, cropTypes, farmingType, harvestFrequency, expectedYield, hasStorage, bankAccount, upiId, aadhaarId, panchayat, taluk,
            // Buyer Data
            buyerType, contactPerson, preferredSlots, preferredCategories, avgOrderSize, purchaseFrequency, isBulkBuyer, paymentPreference, invoiceRequired,
            // Hub Data
            hubName, storageCapacity, coldStorage, operatingHours, vehicleTypes, govtId, villagesCovered
        } = req.body;

        // Check if user exists
        const userCheck = await client.query("SELECT * FROM users WHERE email = $1", [email]);
        if (userCheck.rows.length > 0) {
            await client.query('ROLLBACK');
            return res.status(400).json({ message: "User already exists" });
        }

        // Insert into users table
        const newUserQuery = `
            INSERT INTO users (name, email, password, role, phone, is_verified, is_active) 
            VALUES ($1, $2, $3, $4, $5, $6, $7) 
            RETURNING id, name, email, role`;
        const newUserValues = [name, email, password, role, phone, true, true];
        const userResult = await client.query(newUserQuery, newUserValues);
        const userId = userResult.rows[0].id;

        // Insert into specific role table
        if (role === 'farmer') {
            const farmerQuery = `
                INSERT INTO farmers (
                    user_id, farm_name, village, district, state, latitude, longitude, 
                    crop_types, farm_size, is_approved, aadhaar_id, panchayat, taluk,
                    farming_type, harvest_frequency, expected_yield, has_storage, 
                    bank_account_number, upi_id
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
                RETURNING *`;

            // Format arrays for Postgres (e.g. {Apple,Banana})
            const cropTypesArray = Array.isArray(cropTypes) ? cropTypes : (cropTypes ? cropTypes.split(',').map(s => s.trim()) : []);

            const farmerValues = [
                userId, farmName, village, district, state, latitude || 0, longitude || 0,
                cropTypesArray, farmSize || 0, true, aadhaarId, panchayat, taluk,
                farmingType, harvestFrequency, expectedYield, hasStorage || false,
                bankAccount, upiId
            ];
            await client.query(farmerQuery, farmerValues);

        } else if (role === 'buyer') {
            const buyerQuery = `
                INSERT INTO buyers (
                    user_id, address, city, state, pincode, latitude, longitude,
                    buyer_type, contact_person, preferred_slots, preferred_categories,
                    avg_order_size, purchase_frequency, is_bulk_buyer, payment_preference, invoice_required
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
                RETURNING *`;

            const buyerValues = [
                userId, address, city, state, pincode, latitude || 0, longitude || 0,
                buyerType, contactPerson, preferredSlots || [], preferredCategories || [],
                avgOrderSize, purchaseFrequency, isBulkBuyer || false, paymentPreference, invoiceRequired || false
            ];
            await client.query(buyerQuery, buyerValues);

        } else if (role === 'coordinator') {
            const hubQuery = `
                INSERT INTO hubs (
                    name, village, district, state, pincode, latitude, longitude,
                    storage_capacity, cold_storage, operating_hours, vehicle_types, 
                    govt_id, villages_covered, coordinator_user_id, is_active
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
                RETURNING *`;

            // Hub logic: A coordinator creates a hub. 
            // Note: In the frontend, the coordinator IS the hub manager.

            const villagesArray = Array.isArray(villagesCovered) ? villagesCovered : (villagesCovered ? villagesCovered.split(',').map(s => s.trim()) : []);

            const hubValues = [
                hubName || `${village} Hub`, village, district, state, pincode, latitude || 0, longitude || 0,
                storageCapacity || 0, coldStorage || false, operatingHours, vehicleTypes || [],
                govtId, villagesArray, userId, true
            ];
            await client.query(hubQuery, hubValues);
        }

        await client.query('COMMIT');
        res.status(201).json({ message: "User registered successfully", user: userResult.rows[0] });

    } catch (err) {
        await client.query('ROLLBACK');
        console.error("Registration Error:", err.message);
        res.status(500).json({ message: "Server Error", error: err.message });
    } finally {
        client.release();
    }
});

// 2. Get All Users (Admin/Debug)
app.get("/users", async (req, res) => {
    try {
        const allUsers = await pool.query("SELECT * FROM users");
        res.json(allUsers.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// ─────────────────────────────────────────────
// 3. Orders
// ─────────────────────────────────────────────

// In-memory order store (persists until server restart)
const inMemoryOrders = [];

// POST /orders — receive a new order from the buyer
app.post("/orders", (req, res) => {
    const order = req.body;

    if (!order || !order.orderNumber) {
        return res.status(400).json({ message: "Invalid order payload." });
    }

    // Save to in-memory store
    inMemoryOrders.push({ ...order, receivedAt: new Date().toISOString() });

    // ── SERVER-SIDE NOTIFICATION ──────────────────────────────────────────
    console.log("\n╔══════════════════════════════════════════════════════════╗");
    console.log("║  🛒  NEW ORDER RECEIVED                                  ║");
    console.log("╠══════════════════════════════════════════════════════════╣");
    console.log(`║  Order #:   ${String(order.orderNumber).padEnd(43)}║`);
    console.log(`║  Buyer:     ${String(order.buyerName || "N/A").padEnd(43)}║`);
    console.log(`║  Hub ID:    ${String(order.hubId || "N/A").padEnd(43)}║`);
    console.log(`║  Amount:    ₹${String(order.totalAmount || 0).padEnd(42)}║`);
    console.log(`║  Items:     ${String(order.items?.length || 0).padEnd(43)}║`);
    console.log(`║  Status:    ${String(order.status || "pending_hub_confirmation").padEnd(43)}║`);
    console.log(`║  Time:      ${String(new Date().toLocaleString()).padEnd(43)}║`);
    console.log("╚══════════════════════════════════════════════════════════╝\n");
    // ──────────────────────────────────────────────────────────────────────

    res.status(201).json({
        message: "Order received successfully",
        orderId: order.id,
        serverTimestamp: new Date().toISOString(),
    });
});

// GET /orders — fetch all received orders
app.get("/orders", (req, res) => {
    res.json(inMemoryOrders);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

const pool = require("./db");

async function testConnection() {
    try {
        console.log("Testing connection...");
        const res = await pool.query("SELECT count(*) FROM users");
        console.log("Users count:", res.rows[0].count);
    } catch (err) {
        console.error("Connection failed:", err.message);
    } finally {
        pool.end();
    }
}

testConnection();

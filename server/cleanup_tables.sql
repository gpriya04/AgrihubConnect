-- ============================================
-- CLEANUP SCRIPT (Run this if you need to start fresh)
-- ============================================

-- Drop all tables in the correct order (to avoid foreign key constraints)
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

-- Now run the database.sql script to recreate all tables

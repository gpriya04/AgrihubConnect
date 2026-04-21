-- ============================================
-- VERIFICATION SCRIPT
-- Run this to check what tables exist
-- ============================================

SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

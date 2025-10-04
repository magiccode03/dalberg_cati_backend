-- Remove unique constraints from user table fields that should not be unique
-- portal_slug, mobile, and agency should allow duplicates

-- Disable foreign key checks temporarily
SET FOREIGN_KEY_CHECKS = 0;

-- Remove unique constraint from portal_slug
ALTER TABLE user DROP INDEX portal_slug;

-- Add back the index without unique constraint
ALTER TABLE user ADD INDEX idx_portal_slug (portal_slug);

-- Note: mobile and agency don't have unique constraints in the original schema
-- but let's ensure they have proper indexes for performance

-- Add index for mobile field (if not exists)
-- ALTER TABLE user ADD INDEX idx_mobile (mobile);

-- Add index for agency field (if not exists)  
-- ALTER TABLE user ADD INDEX idx_agency (agency);

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Verify the changes
SHOW INDEX FROM user WHERE Key_name IN ('portal_slug', 'idx_portal_slug');

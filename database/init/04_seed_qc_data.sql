-- =============================================
-- QC TEAM REGISTRATION SEED DATA
-- =============================================

-- Insert sample QC agencies
INSERT INTO agency (id, name, username, password, status, created_at, updated_at) VALUES
(1, 'QC Agency 1', 'qc_agency_1', '$2b$10$example_hash_1', 1, NOW(), NOW()),
(2, 'QC Agency 2', 'qc_agency_2', '$2b$10$example_hash_2', 1, NOW(), NOW()),
(3, 'QC Agency 3', 'qc_agency_3', '$2b$10$example_hash_3', 0, NOW(), NOW());



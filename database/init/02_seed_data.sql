-- =============================================
-- SEED DATA FOR ROLES AND BASIC SYSTEM DATA
-- =============================================

-- Insert default roles (Super Admin, Admin, PMT)
INSERT INTO roles (name, display_name, description, level) VALUES
('super_admin', 'Super Administrator', 'Full system access with all permissions', 3),
('admin', 'Administrator', 'Administrative access with most permissions', 2),
('pmt', 'Project Management Team', 'Project management and survey access', 1);

-- Insert default features
INSERT INTO features (name, display_name, description, category, module, sort_order) VALUES
-- Survey Management Features
('survey_view', 'View Surveys', 'View survey data and analytics', 'survey', 'frontend', 1),
('survey_create', 'Create Surveys', 'Create new survey instances', 'survey', 'frontend', 2),
('survey_edit', 'Edit Surveys', 'Edit existing survey data', 'survey', 'frontend', 3),
('survey_delete', 'Delete Surveys', 'Delete survey data', 'survey', 'frontend', 4),
('survey_export', 'Export Surveys', 'Export survey data to various formats', 'survey', 'frontend', 5),

-- Analytics Features
('analytics_view', 'View Analytics', 'View survey analytics and reports', 'analytics', 'frontend', 10),
('analytics_create', 'Create Reports', 'Create custom analytics reports', 'analytics', 'frontend', 11),
('analytics_export', 'Export Analytics', 'Export analytics data', 'analytics', 'frontend', 12),

-- User Management Features
('user_view', 'View Users', 'View user accounts and profiles', 'user_management', 'frontend', 20),
('user_create', 'Create Users', 'Create new user accounts', 'user_management', 'frontend', 21),
('user_edit', 'Edit Users', 'Edit user accounts and profiles', 'user_management', 'frontend', 22),
('user_delete', 'Delete Users', 'Delete user accounts', 'user_management', 'frontend', 23),
('role_manage', 'Manage Roles', 'Manage user roles and permissions', 'user_management', 'frontend', 24),

-- System Management Features
('system_settings', 'System Settings', 'Access system configuration', 'system', 'frontend', 30),
('feature_manage', 'Manage Features', 'Manage system features and permissions', 'system', 'frontend', 31),
('page_manage', 'Manage Pages', 'Manage frontend pages and routes', 'system', 'frontend', 32),
('api_manage', 'Manage APIs', 'Manage API endpoints and access', 'system', 'frontend', 33),

-- API Features
('api_survey', 'Survey API', 'Access to survey-related APIs', 'survey', 'api', 40),
('api_analytics', 'Analytics API', 'Access to analytics APIs', 'analytics', 'api', 41),
('api_user', 'User API', 'Access to user management APIs', 'user_management', 'api', 42),
('api_system', 'System API', 'Access to system APIs', 'system', 'api', 43);

-- Insert default pages
INSERT INTO pages (name, display_name, description, route, component, layout, is_public, requires_auth, sort_order) VALUES
('dashboard', 'Dashboard', 'Main dashboard page', '/dashboard', 'Dashboard', 'default', false, true, 1),
('surveys', 'Surveys', 'Survey management page', '/surveys', 'Surveys', 'default', false, true, 2),
('analytics', 'Analytics', 'Analytics and reports page', '/analytics', 'Analytics', 'default', false, true, 3),
('users', 'Users', 'User management page', '/users', 'Users', 'default', false, true, 4),
('roles', 'Roles', 'Role management page', '/roles', 'Roles', 'default', false, true, 5),
('features', 'Features', 'Feature management page', '/features', 'Features', 'default', false, true, 6),
('pages', 'Pages', 'Page management page', '/pages', 'Pages', 'default', false, true, 7),
('apis', 'API Management', 'API management page', '/apis', 'APIs', 'default', false, true, 8),
('settings', 'Settings', 'System settings page', '/settings', 'Settings', 'default', false, true, 9),
('profile', 'Profile', 'User profile page', '/profile', 'Profile', 'default', false, true, 10);

-- Insert default API endpoints
INSERT INTO api_endpoints (name, display_name, description, method, path, category, rate_limit_per_minute) VALUES
-- Authentication APIs
('auth_login', 'User Login', 'Authenticate user and return tokens', 'POST', '/api/auth/login', 'system', 10),
('auth_logout', 'User Logout', 'Logout user and invalidate tokens', 'POST', '/api/auth/logout', 'system', 50),
('auth_refresh', 'Refresh Token', 'Refresh authentication token', 'POST', '/api/auth/refresh', 'system', 20),
('auth_me', 'Get Current User', 'Get current authenticated user data', 'GET', '/api/auth/me', 'system', 100),

-- Survey APIs
('survey_list', 'List Surveys', 'Get list of surveys with filtering', 'GET', '/api/surveys', 'survey', 100),
('survey_create', 'Create Survey', 'Create new survey instance', 'POST', '/api/surveys', 'survey', 50),
('survey_get', 'Get Survey', 'Get survey details by ID', 'GET', '/api/surveys/{id}', 'survey', 100),
('survey_update', 'Update Survey', 'Update survey data', 'PUT', '/api/surveys/{id}', 'survey', 50),
('survey_delete', 'Delete Survey', 'Delete survey by ID', 'DELETE', '/api/surveys/{id}', 'survey', 25),
('survey_export', 'Export Survey', 'Export survey data', 'GET', '/api/surveys/{id}/export', 'survey', 20),

-- Analytics APIs
('analytics_overview', 'Analytics Overview', 'Get analytics overview data', 'GET', '/api/analytics/overview', 'analytics', 100),
('analytics_reports', 'Analytics Reports', 'Get analytics reports', 'GET', '/api/analytics/reports', 'analytics', 100),
('analytics_metrics', 'Analytics Metrics', 'Get analytics metrics', 'GET', '/api/analytics/metrics', 'analytics', 100),
('analytics_export', 'Export Analytics', 'Export analytics data', 'GET', '/api/analytics/export', 'analytics', 20),

-- User Management APIs
('user_list', 'List Users', 'Get list of users with filtering', 'GET', '/api/users', 'user_management', 100),
('user_create', 'Create User', 'Create new user account', 'POST', '/api/users', 'user_management', 50),
('user_get', 'Get User', 'Get user details by ID', 'GET', '/api/users/{id}', 'user_management', 100),
('user_update', 'Update User', 'Update user data', 'PUT', '/api/users/{id}', 'user_management', 50),
('user_delete', 'Delete User', 'Delete user by ID', 'DELETE', '/api/users/{id}', 'user_management', 25),

-- Role Management APIs
('role_list', 'List Roles', 'Get list of roles', 'GET', '/api/roles', 'user_management', 100),
('role_create', 'Create Role', 'Create new role', 'POST', '/api/roles', 'user_management', 50),
('role_get', 'Get Role', 'Get role details by ID', 'GET', '/api/roles/{id}', 'user_management', 100),
('role_update', 'Update Role', 'Update role data', 'PUT', '/api/roles/{id}', 'user_management', 50),
('role_delete', 'Delete Role', 'Delete role by ID', 'DELETE', '/api/roles/{id}', 'user_management', 25),

-- Feature Management APIs
('feature_list', 'List Features', 'Get list of features', 'GET', '/api/features', 'system', 100),
('feature_create', 'Create Feature', 'Create new feature', 'POST', '/api/features', 'system', 50),
('feature_get', 'Get Feature', 'Get feature details by ID', 'GET', '/api/features/{id}', 'system', 100),
('feature_update', 'Update Feature', 'Update feature data', 'PUT', '/api/features/{id}', 'system', 50),
('feature_delete', 'Delete Feature', 'Delete feature by ID', 'DELETE', '/api/features/{id}', 'system', 25),

-- Page Management APIs
('page_list', 'List Pages', 'Get list of pages', 'GET', '/api/pages', 'system', 100),
('page_create', 'Create Page', 'Create new page', 'POST', '/api/pages', 'system', 50),
('page_get', 'Get Page', 'Get page details by ID', 'GET', '/api/pages/{id}', 'system', 100),
('page_update', 'Update Page', 'Update page data', 'PUT', '/api/pages/{id}', 'system', 50),
('page_delete', 'Delete Page', 'Delete page by ID', 'DELETE', '/api/pages/{id}', 'system', 25),

-- API Management APIs
('api_endpoint_list', 'List API Endpoints', 'Get list of API endpoints', 'GET', '/api/api-endpoints', 'system', 100),
('api_endpoint_create', 'Create API Endpoint', 'Create new API endpoint', 'POST', '/api/api-endpoints', 'system', 50),
('api_endpoint_get', 'Get API Endpoint', 'Get API endpoint details by ID', 'GET', '/api/api-endpoints/{id}', 'system', 100),
('api_endpoint_update', 'Update API Endpoint', 'Update API endpoint data', 'PUT', '/api/api-endpoints/{id}', 'system', 50),
('api_endpoint_delete', 'Delete API Endpoint', 'Delete API endpoint by ID', 'DELETE', '/api/api-endpoints/{id}', 'system', 25);

-- Grant permissions to Super Admin (all permissions)
INSERT INTO role_features (role_id, feature_id, can_view, can_create, can_update, can_delete, can_export)
SELECT 1, id, true, true, true, true, true FROM features;

-- Grant permissions to Admin (most permissions except system management)
INSERT INTO role_features (role_id, feature_id, can_view, can_create, can_update, can_delete, can_export)
SELECT 2, id, true, true, true, false, true FROM features 
WHERE category IN ('survey', 'analytics', 'user_management');

-- Grant limited permissions to PMT (survey and analytics only)
INSERT INTO role_features (role_id, feature_id, can_view, can_create, can_update, can_delete, can_export)
SELECT 3, id, true, true, false, false, true FROM features 
WHERE category IN ('survey', 'analytics');

-- Grant API access to Super Admin (all APIs)
INSERT INTO role_api_access (role_id, api_endpoint_id, can_access)
SELECT 1, id, true FROM api_endpoints;

-- Grant API access to Admin (most APIs except system management)
INSERT INTO role_api_access (role_id, api_endpoint_id, can_access)
SELECT 2, id, true FROM api_endpoints 
WHERE category IN ('survey', 'analytics', 'user_management', 'system') 
AND name NOT LIKE '%feature%' AND name NOT LIKE '%page%' AND name NOT LIKE '%api_endpoint%';

-- Grant API access to PMT (survey and analytics APIs only)
INSERT INTO role_api_access (role_id, api_endpoint_id, can_access)
SELECT 3, id, true FROM api_endpoints 
WHERE category IN ('survey', 'analytics');

-- Link pages to features
INSERT INTO page_features (page_id, feature_id, is_required)
VALUES
(1, 1, false), -- dashboard -> survey_view
(2, 1, true),  -- surveys -> survey_view
(2, 2, false), -- surveys -> survey_create
(2, 3, false), -- surveys -> survey_edit
(2, 4, false), -- surveys -> survey_delete
(3, 10, true), -- analytics -> analytics_view
(3, 11, false), -- analytics -> analytics_create
(4, 20, true), -- users -> user_view
(4, 21, false), -- users -> user_create
(4, 22, false), -- users -> user_edit
(4, 23, false), -- users -> user_delete
(5, 24, true), -- roles -> role_manage
(6, 31, true), -- features -> feature_manage
(7, 32, true), -- pages -> page_manage
(8, 33, true); -- apis -> api_manage

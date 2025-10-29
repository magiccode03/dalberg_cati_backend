/**
 * Centralized Message Management System
 * 
 * This file contains all application messages organized by category:
 * - Error messages
 * - Success messages  
 * - Validation messages
 * - Info messages
 * 
 * Messages are organized by feature/module for easy maintenance
 */

export const MESSAGES = {
  // =============================================================================
  // AUTHENTICATION MESSAGES
  // =============================================================================
  AUTH: {
    // Success Messages
    SUCCESS: {
      LOGIN_SUCCESS: 'Login successful',
      LOGOUT_SUCCESS: 'Logout successful',
      REGISTER: 'User registered successfully',
      TOKEN_REFRESHED: 'Token refreshed successfully',
      PASSWORD_CHANGE: 'Password changed successfully',
      PASSWORD_RESET: 'Password reset email sent',
      PASSWORD_RESET_CONFIRM: 'Password reset completed successfully',
      ACCOUNT_ACTIVATED: 'Account activated successfully',
      ACCOUNT_DEACTIVATED: 'Account deactivated successfully',
    },

    // Error Messages
    ERROR: {
      INVALID_CREDENTIALS: 'Invalid credentials',
      ACCOUNT_DEACTIVATED: 'Account is deactivated',
      AUTHENTICATION_REQUIRED: 'Authentication required',
      TOKEN_EXPIRED: 'Token has expired',
      INVALID_TOKEN: 'Invalid token',
      INVALID_REFRESH_TOKEN: 'Invalid refresh token',
      USER_NOT_FOUND: 'User not found',
      USER_INACTIVE: 'User not found or inactive',
      PASSWORD_MISMATCH: 'Current password is incorrect',
      PASSWORD_RESET_TOKEN_INVALID: 'Invalid or expired password reset token',
      EMAIL_ALREADY_EXISTS: 'User with this email already exists',
      ACCOUNT_LOCKED: 'Account is locked due to multiple failed attempts',
      SESSION_EXPIRED: 'Session has expired',
    },

    // Validation Messages
    VALIDATION: {
      EMAIL_REQUIRED: 'Email is required',
      PASSWORD_REQUIRED: 'Password is required',
      FIRST_NAME_REQUIRED: 'First name is required',
      LAST_NAME_REQUIRED: 'Last name is required',
      PORTAL_SLUG_REQUIRED: 'Portal slug is required',
      ROLE_ID_REQUIRED: 'Role ID is required',
      EMAIL_INVALID: 'Invalid email format',
      PASSWORD_TOO_SHORT: 'Password must be at least 8 characters long',
      PASSWORD_TOO_WEAK: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      PORTAL_SLUG_INVALID: 'Portal slug can only contain letters, numbers, and hyphens',
      PORTAL_SLUG_TOO_SHORT: 'Portal slug must be at least 3 characters long',
      PORTAL_SLUG_TOO_LONG: 'Portal slug cannot exceed 50 characters',
      ALL_FIELDS_REQUIRED: 'All required fields must be provided',
      REFRESH_TOKEN_REQUIRED: 'Refresh token is required',
      CURRENT_PASSWORD_REQUIRED: 'Current password is required',
      NEW_PASSWORD_REQUIRED: 'New password is required',
      CONFIRM_PASSWORD_REQUIRED: 'Confirm password is required',
      PASSWORDS_DO_NOT_MATCH: 'Passwords do not match',
    },
  },

  // =============================================================================
  // USER MANAGEMENT MESSAGES
  // =============================================================================
  USER: {
    // Success Messages
    SUCCESS: {
      CREATED: 'User created successfully',
      UPDATED: 'User updated successfully',
      DELETED: 'User deleted successfully',
      PROFILE_UPDATED: 'User profile updated successfully',
      ACTIVATED: 'User activated successfully',
      DEACTIVATED: 'User deactivated successfully',
      LIST_RETRIEVED: 'Users retrieved successfully',
      RETRIEVED: 'User retrieved successfully',
    },

    // Error Messages
    ERROR: {
      NOT_FOUND: 'User not found',
      ALREADY_EXISTS: 'User with this email or portal slug already exists',
      INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to perform this action',
      CANNOT_DELETE_SELF: 'Cannot delete your own account',
      CANNOT_MODIFY_SUPER_ADMIN: 'Cannot modify Super Admin account',
      CANNOT_CREATE_HIGHER_ROLE: 'Cannot create user with higher role level',
      CANNOT_ASSIGN_HIGHER_ROLE: 'Cannot assign role with higher level than your own',
      INVALID_ROLE: 'Invalid or inactive role',
      PROFILE_NOT_FOUND: 'User profile not found',
      PHONE_INVALID: 'Invalid phone number format',
      AVATAR_UPLOAD_FAILED: 'Failed to upload avatar',
      EMAIL_EXISTS: 'User with this email already exists',
      UNIQUE_ID_EXISTS: 'User with this unique ID already exists',
      NO_UPDATES: 'No updates provided',
    },

    // Validation Messages
    VALIDATION: {
      ID_REQUIRED: 'User ID is required',
      EMAIL_UNIQUE: 'Email must be unique',
      PORTAL_SLUG_UNIQUE: 'Portal slug must be unique',
      PHONE_INVALID_FORMAT: 'Phone number must be in valid format',
      AVATAR_SIZE_LIMIT: 'Avatar file size must be less than 5MB',
      AVATAR_TYPE_INVALID: 'Avatar must be a valid image file (JPEG, PNG, GIF)',
      VALIDATION_ERROR: 'Validation error',
    },
  },

  // =============================================================================
  // ROLE MANAGEMENT MESSAGES
  // =============================================================================
  ROLE: {
    // Success Messages
    SUCCESS: {
      CREATED: 'Role created successfully',
      UPDATED: 'Role updated successfully',
      DELETED: 'Role deleted successfully',
      FEATURE_ASSIGNED: 'Feature assigned to role successfully',
      FEATURE_UPDATED: 'Role feature updated successfully',
      FEATURE_REMOVED: 'Feature removed from role successfully',
      LIST_RETRIEVED: 'Roles retrieved successfully',
      RETRIEVED: 'Role retrieved successfully',
    },

    // Error Messages
    ERROR: {
      NOT_FOUND: 'Role not found',
      ALREADY_EXISTS: 'Role with this name already exists',
      INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to manage roles',
      CANNOT_DELETE_IN_USE: 'Cannot delete role that is assigned to users',
      CANNOT_DELETE_WITH_USERS: 'Cannot delete role that is assigned to users',
      CANNOT_MODIFY_SUPER_ADMIN: 'Cannot modify Super Admin role',
      INVALID_LEVEL: 'Invalid role level',
      LEVEL_TOO_HIGH: 'Cannot assign role with higher level than your own',
      FEATURE_NOT_FOUND: 'Feature not found',
      FEATURE_ALREADY_ASSIGNED: 'Feature is already assigned to this role',
      NO_UPDATES: 'No updates provided',
    },

    // Validation Messages
    VALIDATION: {
      NAME_REQUIRED: 'Role name is required',
      DISPLAY_NAME_REQUIRED: 'Display name is required',
      NAME_UNIQUE: 'Role name must be unique',
      DISPLAY_NAME_UNIQUE: 'Display name must be unique',
      LEVEL_REQUIRED: 'Role level is required',
      LEVEL_INVALID: 'Role level must be between 1 and 3',
      DESCRIPTION_TOO_LONG: 'Description cannot exceed 500 characters',
      VALIDATION_ERROR: 'Validation error',
    },
  },

  // =============================================================================
  // CATI AC DETAIL MESSAGES
  // =============================================================================
  CATI: {
    // Success Messages
    SUCCESS: {
      AC_DETAIL_RETRIEVED: 'AC detail retrieved successfully',
      AC_DETAILS_RETRIEVED: 'AC details retrieved successfully',
      AC_DETAIL_SUMMARY_RETRIEVED: 'AC detail summary retrieved successfully',
      AC_CODE_CHECK_COMPLETED: 'AC code existence check completed',
      AC_DETAILS_BY_STATE_RETRIEVED: 'AC details by state retrieved successfully',
      AC_DETAILS_BY_DISTRICT_RETRIEVED: 'AC details by district retrieved successfully',
      AC_DETAILS_SEARCH_COMPLETED: 'AC details search completed successfully',
         AC_DETAILS_WITH_VOTER_STATS_RETRIEVED: 'AC details with voter statistics retrieved successfully',
         DATA_ASSIGNED_SUCCESSFULLY: 'Data assigned to telecaller successfully',
         ASSIGNMENT_STATS_RETRIEVED: 'Assignment statistics retrieved successfully',
         ASSIGNMENT_HISTORY_RETRIEVED: 'Telecaller assignment history retrieved successfully',
         AVAILABLE_DATA_CHECK_COMPLETED: 'Available data check completed successfully',
         ASSIGNMENT_VALIDATION_COMPLETED: 'Assignment validation completed',
       },

    // Error Messages
    ERROR: {
      AC_DETAIL_NOT_FOUND: 'AC detail not found',
      AC_CODE_REQUIRED: 'AC code is required',
      STATE_CODE_REQUIRED: 'State code is required',
      DISTRICT_CODE_REQUIRED: 'District code is required',
       SEARCH_TERM_REQUIRED: 'Search term is required',
       INTERNAL_ERROR: 'Internal server error',
       NO_AVAILABLE_DATA: 'No available data found for assignment',
       TELEFORM_USER_ID_REQUIRED: 'Teleform user ID is required',
       ASSIGNMENT_VALIDATION_FAILED: 'Assignment validation failed',
       INVALID_ASSIGNMENT_REQUEST: 'Invalid assignment request',
     },

    // Validation Messages
    VALIDATION: {
      VALIDATION_ERROR: 'Validation error',
    },
  },

  // =============================================================================
  // FEATURE MANAGEMENT MESSAGES
  // =============================================================================
  FEATURE: {
    // Success Messages
    SUCCESS: {
      CREATED: 'Feature created successfully',
      UPDATED: 'Feature updated successfully',
      DELETED: 'Feature deleted successfully',
      LIST_RETRIEVED: 'Features retrieved successfully',
      RETRIEVED: 'Feature retrieved successfully',
    },

    // Error Messages
    ERROR: {
      NOT_FOUND: 'Feature not found',
      ALREADY_EXISTS: 'Feature with this name already exists',
      INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to manage features',
      CANNOT_DELETE_IN_USE: 'Cannot delete feature that is assigned to roles',
      INVALID_CATEGORY: 'Invalid feature category',
    },

    // Validation Messages
    VALIDATION: {
      NAME_REQUIRED: 'Feature name is required',
      DISPLAY_NAME_REQUIRED: 'Display name is required',
      CATEGORY_REQUIRED: 'Feature category is required',
      NAME_UNIQUE: 'Feature name must be unique',
      DISPLAY_NAME_UNIQUE: 'Display name must be unique',
    },
  },

  // =============================================================================
  // WEBHOOK MESSAGES
  // =============================================================================
  WEBHOOK: {
    // Success Messages
    SUCCESS: {
      WEBHOOK_VERIFIED: 'Webhook verified successfully',
      CALL_REPORT_PROCESSED: 'Call report processed successfully',
      CALL_REPORTS_RETRIEVED: 'Call reports retrieved successfully',
      CALL_REPORT_RETRIEVED: 'Call report retrieved successfully',
      CALL_STATUS_SUMMARY_RETRIEVED: 'Call status summary retrieved successfully',
      AGENT_PERFORMANCE_RETRIEVED: 'Agent performance data retrieved successfully',
      CAMPAIGN_ANALYSIS_RETRIEVED: 'Campaign analysis data retrieved successfully',
      HEALTH_CHECK_PASSED: 'Webhook service is healthy',
    },

    // Error Messages
    ERROR: {
      WEBHOOK_VERIFICATION_FAILED: 'Webhook verification failed',
      CALL_REPORT_PROCESSING_FAILED: 'Call report processing failed',
      CALL_REPORT_NOT_FOUND: 'Call report not found',
      INVALID_PAYLOAD: 'Invalid webhook payload',
      INTERNAL_ERROR: 'Internal server error',
      DATABASE_ERROR: 'Database error occurred',
      VALIDATION_ERROR: 'Validation error',
    },

    // Validation Messages
    VALIDATION: {
      VALIDATION_ERROR: 'Validation error',
    },
  },

  // =============================================================================
  // CLICK-TO-CALL MESSAGES
  // =============================================================================
  CLICK_TO_CALL: {
    // Success Messages
    SUCCESS: {
      CALL_INITIATED: 'Click-to-call initiated successfully',
      PHONE_VALIDATED: 'Phone number validated successfully',
      STATS_RETRIEVED: 'Click-to-call statistics retrieved successfully',
      HISTORY_RETRIEVED: 'Call history retrieved successfully',
      PHONE_FORMATTED: 'Phone number formatted successfully',
    },

    // Error Messages
    ERROR: {
      CALL_INITIATION_FAILED: 'Failed to initiate click-to-call',
      INVALID_PHONE_FORMAT: 'Invalid phone number format',
      EXTERNAL_SERVICE_ERROR: 'External service error',
      PHONE_VALIDATION_FAILED: 'Phone validation failed',
      STATS_RETRIEVAL_FAILED: 'Failed to retrieve statistics',
      HISTORY_RETRIEVAL_FAILED: 'Failed to retrieve call history',
      INTERNAL_ERROR: 'Internal server error',
      MISSING_CREDENTIALS: 'Missing API credentials',
      NETWORK_ERROR: 'Network error occurred',
      TIMEOUT_ERROR: 'Request timeout',
    },

    // Validation Messages
    VALIDATION: {
      FROM_PHONE_REQUIRED: 'From phone number is required',
      TO_PHONE_REQUIRED: 'To phone number is required',
      INVALID_PHONE_FORMAT: 'Invalid phone number format',
      PHONE_TOO_SHORT: 'Phone number is too short',
      PHONE_TOO_LONG: 'Phone number is too long',
    },
  },

  // =============================================================================
  // TELEFORM USER MESSAGES
  // =============================================================================
  TELEFORM_USER: {
    // Success Messages
    SUCCESS: {
      CREATE_SUCCESS: 'Teleform user created successfully',
      RETRIEVED: 'Teleform user retrieved successfully',
      LIST_RETRIEVED: 'Teleform users retrieved successfully',
      UPDATED: 'Teleform user updated successfully',
      DELETED: 'Teleform user deleted successfully',
      VERIFIED: 'Teleform user verified successfully',
    },
    // Error Messages
    ERROR: {
      NOT_FOUND: 'Teleform user not found',
      ALREADY_EXISTS: 'Teleform user already exists',
      MOBILE_ALREADY_EXISTS: 'Mobile number already registered',
      TELEFORM_ID_ALREADY_EXISTS: 'Teleform user ID already exists',
      INVALID_VERIFICATION: 'Invalid verification data',
      DELETE_FAILED: 'Failed to delete teleform user',
      UPDATE_FAILED: 'Failed to update teleform user',
      CREATE_FAILED: 'Failed to create teleform user',
      VERIFICATION_FAILED: 'Teleform user verification failed',
      INACTIVE_USER: 'Teleform user is inactive',
    },
    // Validation Messages
    VALIDATION: {
      TELEFORM_USER_ID_REQUIRED: 'Teleform user ID is required',
      NAME_REQUIRED: 'Name is required',
      MOBILE_NUMBER_REQUIRED: 'Mobile number is required',
      FORM_ID_REQUIRED: 'Form ID is required',
      INVALID_MOBILE_FORMAT: 'Mobile number must be exactly 10 digits',
      INVALID_TELEFORM_USER_ID: 'Teleform user ID must be a positive number',
      INVALID_FORM_ID: 'Form ID must be a positive number',
      NAME_TOO_LONG: 'Name must not exceed 60 characters',
      VERIFICATION_DATA_REQUIRED: 'Either teleform_user_id or mobile_number must be provided',
    },
  },

  // DATA ENTRY USER MESSAGES
  // =============================================================================
  DATA_ENTRY_USER: {
    // Success Messages
    SUCCESS: {
      CREATED: 'Data entry user created successfully',
      RETRIEVED: 'Data entry user retrieved successfully',
      UPDATED: 'Data entry user updated successfully',
      DELETED: 'Data entry user deleted successfully',
      VERIFIED: 'Data entry user verified successfully',
    },
    // Error Messages
    ERROR: {
      NOT_FOUND: 'Data entry user not found',
      ALREADY_EXISTS: 'Data entry user already exists',
      MOBILE_ALREADY_EXISTS: 'Mobile number already registered',
      DATA_ENTRY_ID_ALREADY_EXISTS: 'Data entry user ID already exists',
      INVALID_VERIFICATION: 'Invalid verification data',
      DELETE_FAILED: 'Failed to delete data entry user',
      UPDATE_FAILED: 'Failed to update data entry user',
      CREATE_FAILED: 'Failed to create data entry user',
      VERIFICATION_FAILED: 'Data entry user verification failed',
      INACTIVE_USER: 'Data entry user is inactive',
    },
    // Validation Messages
    VALIDATION: {
      DATA_ENTRY_USER_ID_REQUIRED: 'Data entry user ID is required',
      NAME_REQUIRED: 'Name is required',
      MOBILE_NUMBER_REQUIRED: 'Mobile number is required',
      FORM_ID_REQUIRED: 'Form ID is required',
      INVALID_MOBILE_FORMAT: 'Mobile number must be exactly 10 digits',
      INVALID_DATA_ENTRY_USER_ID: 'Data entry user ID must be a positive number',
      INVALID_FORM_ID: 'Form ID must be a positive number',
      NAME_TOO_LONG: 'Name must not exceed 60 characters',
      VERIFICATION_DATA_REQUIRED: 'Either data_entry_user_id or mobile_number must be provided',
    },
  },

  // =============================================================================
  // PAGE MANAGEMENT MESSAGES
  // =============================================================================
  PAGE: {
    // Success Messages
    SUCCESS: {
      CREATED: 'Page created successfully',
      UPDATED: 'Page updated successfully',
      DELETED: 'Page deleted successfully',
      FEATURE_ASSIGNED: 'Feature assigned to page successfully',
      FEATURE_UPDATED: 'Page feature updated successfully',
      FEATURE_REMOVED: 'Feature removed from page successfully',
      LIST_RETRIEVED: 'Pages retrieved successfully',
      RETRIEVED: 'Page retrieved successfully',
    },

    // Error Messages
    ERROR: {
      NOT_FOUND: 'Page not found',
      ALREADY_EXISTS: 'Page with this route already exists',
      INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to manage pages',
      CANNOT_DELETE_IN_USE: 'Cannot delete page that has child pages',
      INVALID_ROUTE: 'Invalid page route',
      CIRCULAR_PARENT: 'Cannot set page as parent of itself',
    },

    // Validation Messages
    VALIDATION: {
      NAME_REQUIRED: 'Page name is required',
      ROUTE_REQUIRED: 'Page route is required',
      ROUTE_UNIQUE: 'Page route must be unique',
      ROUTE_INVALID: 'Route must start with /',
      COMPONENT_REQUIRED: 'Component name is required',
    },
  },

  // =============================================================================
  // API MANAGEMENT MESSAGES
  // =============================================================================
  API: {
    // Success Messages
    SUCCESS: {
      ENDPOINT_CREATED: 'API endpoint created successfully',
      ENDPOINT_UPDATED: 'API endpoint updated successfully',
      ENDPOINT_DELETED: 'API endpoint deleted successfully',
      ACCESS_ASSIGNED: 'API access assigned to role successfully',
      ACCESS_UPDATED: 'Role API access updated successfully',
      ACCESS_REMOVED: 'API access removed from role successfully',
      LIST_RETRIEVED: 'API endpoints retrieved successfully',
      RETRIEVED: 'API endpoint retrieved successfully',
      USAGE_LOGS_RETRIEVED: 'API usage logs retrieved successfully',
    },

    // Error Messages
    ERROR: {
      ENDPOINT_NOT_FOUND: 'API endpoint not found',
      ALREADY_EXISTS: 'API endpoint with this method and path already exists',
      INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to access this endpoint',
      RATE_LIMIT_EXCEEDED: 'Rate limit exceeded',
      INVALID_METHOD: 'Invalid HTTP method',
      INVALID_PATH: 'Invalid API path',
    },

    // Validation Messages
    VALIDATION: {
      NAME_REQUIRED: 'API endpoint name is required',
      METHOD_REQUIRED: 'HTTP method is required',
      PATH_REQUIRED: 'API path is required',
      METHOD_INVALID: 'HTTP method must be one of: GET, POST, PUT, PATCH, DELETE',
      PATH_UNIQUE: 'API path must be unique for each method',
      RATE_LIMIT_INVALID: 'Rate limit must be a positive number',
    },
  },

  // =============================================================================
  // FILE MANAGEMENT MESSAGES
  // =============================================================================
  FILE: {
    // Success Messages
    SUCCESS: {
      UPLOADED: 'File uploaded successfully',
      UPLOADED_MULTIPLE: 'Files uploaded successfully',
      UPDATED: 'File updated successfully',
      DELETED: 'File deleted successfully',
      DELETED_MULTIPLE: 'Files deleted successfully',
      LIST_RETRIEVED: 'Files retrieved successfully',
      RETRIEVED: 'File retrieved successfully',
    },

    // Error Messages
    ERROR: {
      NOT_FOUND: 'File not found',
      UPLOAD_FAILED: 'File upload failed',
      DELETE_FAILED: 'File deletion failed',
      INVALID_TYPE: 'Invalid file type',
      SIZE_EXCEEDED: 'File size exceeds maximum allowed size',
      STORAGE_ERROR: 'File storage error',
      INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to access this file',
    },

    // Validation Messages
    VALIDATION: {
      FILE_REQUIRED: 'File is required',
      NAME_REQUIRED: 'File name is required',
      TYPE_REQUIRED: 'File type is required',
      SIZE_REQUIRED: 'File size is required',
      INVALID_EXTENSION: 'File extension not allowed',
      SIZE_TOO_LARGE: 'File size too large',
      SIZE_TOO_SMALL: 'File size too small',
    },
  },

  // =============================================================================
  // DASHBOARD MESSAGES
  // =============================================================================
  DASHBOARD: {
    // Success Messages
    SUCCESS: {
      CREATED: 'Dashboard created successfully',
      UPDATED: 'Dashboard updated successfully',
      DELETED: 'Dashboard deleted successfully',
      SHARED: 'Dashboard shared successfully',
      EXPORTED: 'Dashboard data exported successfully',
      LIST_RETRIEVED: 'Dashboards retrieved successfully',
      RETRIEVED: 'Dashboard retrieved successfully',
    },

    // Error Messages
    ERROR: {
      NOT_FOUND: 'Dashboard not found',
      INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to access this dashboard',
      EXPORT_FAILED: 'Dashboard export failed',
      SHARE_FAILED: 'Dashboard sharing failed',
    },

    // Validation Messages
    VALIDATION: {
      NAME_REQUIRED: 'Dashboard name is required',
      TITLE_REQUIRED: 'Dashboard title is required',
      NAME_UNIQUE: 'Dashboard name must be unique',
    },
  },

  // =============================================================================
  // SYSTEM MESSAGES
  // =============================================================================
  SYSTEM: {
    // Success Messages
    SUCCESS: {
      HEALTHY: 'System is healthy',
      INFO_RETRIEVED: 'System information retrieved successfully',
    },

    // Error Messages
    ERROR: {
      UNHEALTHY: 'System is unhealthy',
      DATABASE_CONNECTION_FAILED: 'Database connection failed',
      CACHE_CONNECTION_FAILED: 'Cache connection failed',
      HEALTH_CHECK_FAILED: 'Health check failed',
      SYSTEM_INFO_FAILED: 'Failed to retrieve system information',
    },

    // Info Messages
    INFO: {
      SERVER_STARTED: 'Server started successfully',
      DATABASE_CONNECTED: 'Database connected successfully',
      CACHE_CONNECTED: 'Cache connected successfully',
      GRACEFUL_SHUTDOWN: 'Server shutting down gracefully',
    },
  },

  // =============================================================================
  // SURVEY ANALYTICS MESSAGES
  // =============================================================================
  SURVEY: {
    // Success Messages
    SUCCESS: {
      DATA_RETRIEVED: 'Survey data retrieved successfully',
      ANALYTICS_GENERATED: 'Analytics generated successfully',
      REPORT_GENERATED: 'Report generated successfully',
      EXPORTED: 'Survey data exported successfully',
    },

    // Error Messages
    ERROR: {
      DATA_NOT_FOUND: 'Survey data not found',
      INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to access survey data',
      ANALYTICS_FAILED: 'Failed to generate analytics',
      EXPORT_FAILED: 'Failed to export survey data',
    },

    // Validation Messages
    VALIDATION: {
      DATE_RANGE_REQUIRED: 'Date range is required',
      INVALID_DATE_FORMAT: 'Invalid date format',
      DATE_RANGE_INVALID: 'End date must be after start date',
      REGION_REQUIRED: 'Region is required',
      AC_REQUIRED: 'Assembly Constituency is required',
    },
  },

  // =============================================================================
  // POLLING STATION DYNAMIC MESSAGES
  // =============================================================================
  POLLING_STATION_DYNAMIC: {
    // Success Messages
    SUCCESS: {
      CREATED: 'Polling station dynamic record created successfully',
      UPDATED: 'Polling station dynamic record updated successfully',
      DELETED: 'Polling station dynamic record deleted successfully',
      LIST_RETRIEVED: 'Polling station dynamic records retrieved successfully',
      RETRIEVED: 'Polling station dynamic record retrieved successfully',
      BULK_UPDATE_SUCCESSFUL: 'Bulk update completed successfully',
      BULK_DELETE_SUCCESSFUL: 'Bulk delete completed successfully',
      VALID_INTERVIEW_CALCULATED: 'Valid interview calculation completed successfully',
      PS_LIST_DOWNLOADED: 'PS list downloaded successfully',
      PS_LIST_UPLOADED: 'PS list uploaded successfully',
      FULL_NAME_RETRIEVED: 'Polling station full name retrieved successfully',
      NAME_AND_CODE_RETRIEVED: 'PS name and code retrieved successfully',
    },

    // Error Messages
    ERROR: {
      NOT_FOUND: 'Polling station dynamic record not found',
      ALREADY_EXISTS: 'Polling station dynamic record already exists',
      CREATION_FAILED: 'Failed to create polling station dynamic record',
      UPDATE_FAILED: 'Failed to update polling station dynamic record',
      DELETION_FAILED: 'Failed to delete polling station dynamic record',
      LIST_RETRIEVAL_FAILED: 'Failed to retrieve polling station dynamic records',
      RETRIEVAL_FAILED: 'Failed to retrieve polling station dynamic record',
      BULK_UPDATE_FAILED: 'Bulk update failed',
      BULK_DELETE_FAILED: 'Bulk delete failed',
      VALID_INTERVIEW_CALCULATION_FAILED: 'Valid interview calculation failed',
      PS_LIST_DOWNLOAD_FAILED: 'PS list download failed',
      PS_LIST_UPLOAD_FAILED: 'PS list upload failed',
      FULL_NAME_RETRIEVAL_FAILED: 'Failed to retrieve polling station full name',
      NAME_AND_CODE_RETRIEVAL_FAILED: 'Failed to retrieve PS name and code',
      INVALID_GPS_FORMAT: 'Invalid GPS format. Expected format: "latitude,longitude"',
      FILE_NOT_FOUND: 'File not found',
      NO_RECORDS_FOUND: 'No polling station records found',
      INVALID_FILE_FORMAT: 'Invalid file format',
    },

    // Validation Messages
    VALIDATION: {
      ID_REQUIRED: 'Polling station dynamic ID is required',
      INVALID_ID_FORMAT: 'Invalid ID format',
      GPS_REQUIRED: 'GPS coordinates are required',
      GPS_INVALID: 'Invalid GPS coordinates format',
      AC_CODE_REQUIRED: 'AC code is required',
      POLLING_STATION_NO_REQUIRED: 'Polling station number is required',
      FILE_PATH_REQUIRED: 'File path is required',
      BULK_IDS_REQUIRED: 'IDs array is required for bulk operations',
      BULK_UPDATE_DATA_REQUIRED: 'Update data is required for bulk update',
    },
  },

  // =============================================================================
  // GENERAL MESSAGES
  // =============================================================================
  GENERAL: {
    // Success Messages
    SUCCESS: {
      OPERATION_COMPLETED: 'Operation completed successfully',
      DATA_RETRIEVED: 'Data retrieved successfully',
      SETTINGS_UPDATED: 'Settings updated successfully',
    },

    // Error Messages
    ERROR: {
      INTERNAL_SERVER_ERROR: 'Internal server error',
      NOT_FOUND: 'Resource not found',
      UNAUTHORIZED: 'Unauthorized access',
      FORBIDDEN: 'Access forbidden',
      BAD_REQUEST: 'Bad request',
      CONFLICT: 'Resource conflict',
      VALIDATION_ERROR: 'Validation error',
      RATE_LIMIT_EXCEEDED: 'Too many requests',
      SERVICE_UNAVAILABLE: 'Service unavailable',
    },

    // Validation Messages
    VALIDATION: {
      REQUIRED_FIELD: 'This field is required',
      INVALID_FORMAT: 'Invalid format',
      TOO_SHORT: 'Value is too short',
      TOO_LONG: 'Value is too long',
      INVALID_RANGE: 'Value is out of valid range',
      INVALID_CHOICE: 'Invalid choice',
      UNIQUE_CONSTRAINT: 'Value must be unique',
    },
  },
};

/**
 * Message Helper Functions
 */
export class MessageHelper {
  /**
   * Get a message by path (e.g., 'AUTH.SUCCESS.LOGIN')
   */
  static get(path: string, defaultValue?: string): string {
    const keys = path.split('.');
    let current: any = MESSAGES;
    
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        return defaultValue || path;
      }
    }
    
    return typeof current === 'string' ? current : (defaultValue || path);
  }

  /**
   * Get error message
   */
  static getError(category: string, key: string, defaultValue?: string): string {
    return this.get(`${category}.ERROR.${key}`, defaultValue);
  }

  /**
   * Get success message
   */
  static getSuccess(category: string, key: string, defaultValue?: string): string {
    return this.get(`${category}.SUCCESS.${key}`, defaultValue);
  }

  /**
   * Get validation message
   */
  static getValidation(category: string, key: string, defaultValue?: string): string {
    return this.get(`${category}.VALIDATION.${key}`, defaultValue);
  }

  /**
   * Get general error message
   */
  static getGeneralError(key: string, defaultValue?: string): string {
    return this.getError('GENERAL', key, defaultValue);
  }

  /**
   * Get general success message
   */
  static getGeneralSuccess(key: string, defaultValue?: string): string {
    return this.getSuccess('GENERAL', key, defaultValue);
  }

  // =============================================================================
  // POLLING STATION DYNAMIC MESSAGE HELPERS
  // =============================================================================
  
  // Success Messages
  static POLLING_STATION_DYNAMIC_CREATED_SUCCESSFULLY = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.CREATED;
  static POLLING_STATION_DYNAMIC_UPDATED_SUCCESSFULLY = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.UPDATED;
  static POLLING_STATION_DYNAMIC_DELETED_SUCCESSFULLY = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.DELETED;
  static POLLING_STATION_DYNAMIC_LIST_RETRIEVED_SUCCESSFULLY = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.LIST_RETRIEVED;
  static POLLING_STATION_DYNAMIC_RETRIEVED_SUCCESSFULLY = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.RETRIEVED;
  static POLLING_STATION_DYNAMIC_BULK_UPDATE_SUCCESSFUL = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.BULK_UPDATE_SUCCESSFUL;
  static POLLING_STATION_DYNAMIC_BULK_DELETE_SUCCESSFUL = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.BULK_DELETE_SUCCESSFUL;
  static POLLING_STATION_DYNAMIC_VALID_INTERVIEW_CALCULATED = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.VALID_INTERVIEW_CALCULATED;
  static POLLING_STATION_DYNAMIC_PS_LIST_DOWNLOADED = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.PS_LIST_DOWNLOADED;
  static POLLING_STATION_DYNAMIC_PS_LIST_UPLOADED = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.PS_LIST_UPLOADED;
  static POLLING_STATION_DYNAMIC_FULL_NAME_RETRIEVED = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.FULL_NAME_RETRIEVED;
  static POLLING_STATION_DYNAMIC_NAME_AND_CODE_RETRIEVED = MESSAGES.POLLING_STATION_DYNAMIC.SUCCESS.NAME_AND_CODE_RETRIEVED;

  // Error Messages
  static POLLING_STATION_DYNAMIC_NOT_FOUND = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.NOT_FOUND;
  static POLLING_STATION_DYNAMIC_CREATION_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.CREATION_FAILED;
  static POLLING_STATION_DYNAMIC_UPDATE_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.UPDATE_FAILED;
  static POLLING_STATION_DYNAMIC_DELETION_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.DELETION_FAILED;
  static POLLING_STATION_DYNAMIC_LIST_RETRIEVAL_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.LIST_RETRIEVAL_FAILED;
  static POLLING_STATION_DYNAMIC_RETRIEVAL_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.RETRIEVAL_FAILED;
  static POLLING_STATION_DYNAMIC_BULK_UPDATE_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.BULK_UPDATE_FAILED;
  static POLLING_STATION_DYNAMIC_BULK_DELETE_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.BULK_DELETE_FAILED;
  static POLLING_STATION_DYNAMIC_VALID_INTERVIEW_CALCULATION_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.VALID_INTERVIEW_CALCULATION_FAILED;
  static POLLING_STATION_DYNAMIC_PS_LIST_DOWNLOAD_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.PS_LIST_DOWNLOAD_FAILED;
  static POLLING_STATION_DYNAMIC_PS_LIST_UPLOAD_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.PS_LIST_UPLOAD_FAILED;
  static POLLING_STATION_DYNAMIC_FULL_NAME_RETRIEVAL_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.FULL_NAME_RETRIEVAL_FAILED;
  static POLLING_STATION_DYNAMIC_NAME_AND_CODE_RETRIEVAL_FAILED = MESSAGES.POLLING_STATION_DYNAMIC.ERROR.NAME_AND_CODE_RETRIEVAL_FAILED;

  // Validation Messages
  static INVALID_ID_FORMAT = MESSAGES.POLLING_STATION_DYNAMIC.VALIDATION.INVALID_ID_FORMAT;
}

export default MESSAGES;

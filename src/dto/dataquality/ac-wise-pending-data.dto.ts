/**
 * AC-wise Pending Data API DTOs
 * PRIMARY USED IN PMT DASHBOARD - Data Transfer Objects for AC-wise Pending Data functionality
 */

import { IsOptional } from 'class-validator';

// No parameters needed as per MD file - endpoint does not accept any URL parameters
export class ACWisePendingDataDto {
  // This endpoint does not accept any URL parameters as per MD file documentation
  // Adding an optional property to satisfy the validation middleware
  @IsOptional()
  _?: any; // Placeholder property to prevent validation errors
}

/**
 * Data Quality DTOs (Data Transfer Objects)
 * PRIMARY USED IN PMT DASHBOARD - Request/Response validation and transformation
 */

import { IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

// Data Quality DTO
export class DataQualityDto {
  // No query parameters needed for data quality endpoint
  // The API uses /api/dataquality without any parameters
  // Agency filtering is handled internally based on user context
  // This is an empty DTO to satisfy validation requirements
}

/**
 * QC Team Registration DTOs (Data Transfer Objects)
 * PRIMARY USED IN PMT DASHBOARD - Request/Response validation and transformation
 */

import { IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

// QC Team Registration DTO
export class QCTeamRegistrationDto {
  // No query parameters needed for QC team registration endpoint
  // The API uses /api/qc-team-registration without any parameters
  // All data is retrieved from the database without filtering
}

import { 
  IsString, 
  IsNumber, 
  IsOptional, 
  IsInt,
  IsNotEmpty,
  Min,
  Max,
  Length,
  MaxLength,
  IsEnum,
  IsDateString 
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * Custom transformer to convert empty values to undefined
 * Handles empty strings, empty arrays, and null values from frontend
 */
function TransformEmpty() {
  return Transform(({ value }) => {
    // Convert empty string to undefined
    if (value === '') return undefined;
    // Convert empty array to undefined
    if (Array.isArray(value) && value.length === 0) return undefined;
    // Convert null to undefined
    if (value === null) return undefined;
    return value;
  });
}

/**
 * Custom transformer to handle arrays by taking the first element
 * Used for fields that frontend sends as arrays but should be single values
 */
function TransformArrayToSingle() {
  return Transform(({ value }) => {
    // Convert empty string to undefined
    if (value === '') return undefined;
    // Convert empty array to undefined
    if (Array.isArray(value) && value.length === 0) return undefined;
    // Convert null to undefined
    if (value === null) return undefined;
    // If array with elements, take the first element
    if (Array.isArray(value) && value.length > 0) return value[0];
    return value;
  });
}

/**
 * DTO for updating CATI Survey Calling Interview
 * Based on cati_survey_calling_interview table schema
 * 
 * For UPDATE operations, all fields are optional since you only update what you provide.
 * The existing database values will satisfy NOT NULL constraints.
 * 
 * Database NOT NULL fields (but optional in UPDATE):
 * - survey_data_id, phone, status (no defaults)
 * - track, priority, call_received, invalid_phone, non_weight (have defaults)
 */
export class UpdateCatiSurveyCallingInterviewDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  data_entry_status?: number;
  // Core Fields (optional for updates)
  
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt({ message: 'Survey data ID must be an integer' })
  survey_data_id?: number;

  @IsOptional()
  @TransformEmpty()
  @IsString({ message: 'Phone must be a string' })
  @Length(10, 10, { message: 'Phone must be exactly 10 digits' })
  phone?: string;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt({ message: 'Status must be an integer' })
  status?: number;

  // Optional Fields with defaults in DB
  
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  track?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  priority?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  call_received?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  invalid_phone?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  non_weight?: number;

  // Optional Fields (can be NULL)
  
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  agency_id?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  supervisor_id?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  teleform_user_id?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Generate date must be a valid date' })
  generate_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  calling_group?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  part_no?: number;

  @IsOptional()
  @IsString()
  @Length(0, 512)
  name?: string;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  call_attempt?: number;

  @IsOptional()
  @IsDateString()
  call_date?: string;

  @IsOptional()
  @IsString()
  @Length(0, 50)
  callid?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  starttime?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  endtime?: number;

  @IsOptional()
  @IsDateString()
  survey_complete_date?: string;

  // Question Fields
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_call_status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_consent?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(150)
  q_age?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_locality?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_register_voter?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_gender?: number;

  // Alternative field names for consent, age, voter, gender
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  consent?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(150)
  resp_age?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  resp_registered_voter?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  resp_gender?: number;

  // Q1 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q1_1?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q1_2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q1_3?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q1_4?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q1_5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q1_44?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q1_other?: string;

  // Additional Question Fields
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q2?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q2_other?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q3?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q3_other?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q4?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q6?: number;

  // Q7 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_3?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_4?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_6?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_7?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_8?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_10?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_11?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_12?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_13?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_44?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7_99?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q7_other?: string;

  // Q8 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_3?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_4?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_7?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_9?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_10?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_11?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_12?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_13?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_14?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_44?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_99?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q8_other?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8a?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8b?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8c?: number;

  // Q10 field (frontend sends as array)
  @IsOptional()
  @TransformArrayToSingle()
  @Type(() => Number)
  @IsInt()
  q10?: number;

  // Q9-Q15 Series (simplified, add more as needed)
  @IsOptional()
  @TransformArrayToSingle()
  @Type(() => Number)
  @IsInt()
  q11?: number;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q11_other?: string;

  // Q11 series fields
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_1?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_2?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_3?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_4?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_5?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_6?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_7?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_8?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_9?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_11?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_13?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_14?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_15?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_44?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q11_99?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12?: number;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q12_other?: string;

  // Q12 series fields
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_1?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_2?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_3?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_5?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_6?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_7?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_8?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_9?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_11?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_12?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_14?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_44?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q12_99?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13?: number;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q13_other?: string;

  // Q13 series fields
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_2?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_3?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_4?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_5?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_6?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_7?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_8?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_9?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_10?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_11?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_12?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_13?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_44?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q13_a?: number;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q13_a_other?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q14?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q14_other?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q15?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q15_other?: string;

  // Additional question fields (alternative naming)
  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q5_oth?: string;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q7?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q8?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q9?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q16?: number;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q8_oth?: string;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q9_oth?: string;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q10_oth?: string;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q11_oth?: string;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q12_oth?: string;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q13_oth?: string;

  // Additional question fields
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q16_a?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q16_b?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q17?: number;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q17_oth?: string;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q18?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q19?: number;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  q19_oth?: string;

  // Response fields (new naming convention)
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  resp_religion?: number;

  @IsOptional()
  @TransformEmpty()
  @IsString()
  @Length(0, 255)
  resp_religion_oth?: string;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  resp_social_cat?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  resp_female_edu?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  resp_male_edu?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  resp_occupation?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  thanks_future?: number;

  // Demographic Fields
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_religion?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q_religion_other?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_social_category?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_caste_jati?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q_caste_jati_other?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_female_education?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  resp_education?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_occupation?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_future_contact?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_interview_status?: number;

  // System Fields
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  cloud_api_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  calling_request_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  invalid_phone_verify_by?: number;

  @IsOptional()
  @IsDateString()
  invalid_phone_verify_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  reject_reason?: number;

  @IsOptional()
  @IsDateString()
  reject_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  recomplete?: number;

  @IsOptional()
  @IsDateString()
  recomplete_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  recomplete_by?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pre_survey_calling_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  re_sent_for_calling?: number;

  // QC Fields
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc?: number;

  @IsOptional()
  @IsDateString()
  qc_assign_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q_intro?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q12?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q11?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q16?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q14?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q28?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_remark?: number;

  @IsOptional()
  @IsDateString()
  qc_complete_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_status?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  qc_audio_status?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  qc_q2?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  qc_q3?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  qc_q4?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  qc_q5?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  qc_q6?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  qc_q7?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  qc_q8?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  qc_q9?: string;

  // Call drop field
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt()
  q_call_drop?: number;

  // Re-QC Fields
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  re_qc_teleform_user_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  re_qc?: number;

  @IsOptional()
  @IsDateString()
  re_qc_assign_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  re_qc_q_intro?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  re_qc_q12?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  re_qc_q11?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  re_qc_q16?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  re_qc_q14?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  re_qc_q28?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  re_qc_remark?: string;

  @IsOptional()
  @IsDateString()
  re_qc_complete_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  re_qc_status?: number;

  // Weight Fields
  @IsOptional()
  @Type(() => Number)
  weight?: number;

  // Metadata Fields
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  form_duration_seconds?: number;

  @IsOptional()
  @IsEnum(['english', 'bengali', 'hindi'], { message: 'Language must be either english, bengali, or hindi' })
  language_used?: 'english' | 'bengali' | 'hindi';

  @IsOptional()
  @IsString()
  @Length(0, 100)
  user_timezone?: string;

  @IsOptional()
  @IsString()
  @Length(0, 100)
  user_localdatetime?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  final_submit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  number_status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  call_not_ring?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  call_ring_status?: number;

  @IsOptional()
  @IsDateString()
  call_reschedule_datetime?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  response?: number;
}


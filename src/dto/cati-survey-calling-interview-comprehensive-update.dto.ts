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
  IsDateString,
  IsDecimal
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
 * Comprehensive DTO for updating CATI Survey Calling Interview
 * Based on the complete cati_survey_calling_interview table schema
 * 
 * This DTO includes ALL fields from the table schema for comprehensive updates
 */
export class CatiSurveyCallingInterviewComprehensiveUpdateDto {
  // Core Fields
  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt({ message: 'Teleform user ID must be an integer' })
  teleform_user_id?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Generate date must be a valid date' })
  generate_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  calling_group?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt({ message: 'Status must be an integer' })
  status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  ac_code?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  part_no?: number;

  @IsOptional()
  @IsString({ message: 'Phone must be a string' })
  @Length(10, 10, { message: 'Phone must be exactly 10 digits' })
  phone?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  call_attempt?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  call_received?: number;

  @IsOptional()
  @TransformEmpty()
  @Type(() => Number)
  @IsInt({ message: 'Web form set must be an integer' })
  @Min(0)
  @Max(3, { message: 'web_form_set must not be greater than 3' })
  web_form_set?: number;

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
  @Type(() => Number)
  @IsInt()
  q_call_status?: number;

  // Consent and Demographics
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

  // Q5 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q5?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q5_oth?: string;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q5_ind?: string;

  // Q6 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q6?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q6_oth?: string;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q6_ind?: string;

  // Q7 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q7?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q7_oth?: string;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q7_ind?: string;

  // Q8 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q8_oth?: string;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q8_ind?: string;

  // Q9 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q9_oth?: string;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q9_ind?: string;

  // Q10 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_1?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_3?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_4?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_44?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_99?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q10_oth?: string;

  // Q11 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_1?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_3?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_4?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_6?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_7?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_8?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_9?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_10?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_11?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_13?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_14?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_15?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_44?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11_99?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q11_oth?: string;

  // Q12 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_1?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_3?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_6?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_7?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_8?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_9?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_11?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_12?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_14?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_44?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12_99?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q12_oth?: string;

  // Q13 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_3?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_4?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_6?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_7?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_8?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_9?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_10?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_11?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_12?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_13?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_44?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q13_oth?: string;

  // Q14-Q19 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q14?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q15?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q16?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q16_a?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q16_b?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q17?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q17_oth?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q18?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q19?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q19_oth?: string;

  // Response Demographics
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  resp_religion?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  resp_religion_oth?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  resp_caste_jati?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  resp_caste_jati_oth?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  resp_social_cat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  resp_female_edu?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  resp_male_edu?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  resp_occupation?: number;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  resp_name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  thanks_future?: number;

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
  invalid_phone?: number;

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
  @IsDateString()
  call_reschedule_datetime?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_call_drop?: number;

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
  qc_audio_status?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q3?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q4?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q6?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q7?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_q8?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  qc_q9?: string;

  // Q Series (Alternative naming)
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

  // Q1 Series (Vote preferences)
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

  // Q2-Q4 Series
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

  // Q7 Series (Party preferences)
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
  q7_55?: number;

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

  // Q8 Series (Leadership preferences)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q8_2?: number;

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

  // Q9 Series (Development preferences)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_1?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_3?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_4?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_5?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_6?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_7?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_8?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_9?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_10?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_11?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_12?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_13?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_44?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q9_99?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q9_other?: string;

  // Q10 Series (Issues)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_6?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_7?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_8?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_9?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_10?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_11?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_12?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_13?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q10_14?: number;

  @IsOptional()
  @IsString()
  @Length(0, 150)
  q10_other?: string;

  // Q11-Q13 Series
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q11?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q11_other?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q12?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q12_other?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q13_other?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q13_a?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q13_a_other?: string;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q14_other?: string;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q15_other?: string;

  // Caste and Social Categories
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_caste_jati?: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  q_caste_jati_other?: string;

  // Interview Status
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  q_interview_status?: number;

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

  // Weight and Analysis
  @IsOptional()
  @Type(() => Number)
  @IsDecimal({ decimal_digits: '0,5' })
  weight?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  non_weight?: number;

  // Metadata
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  created_at?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  created_by?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  updated_at?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  updated_by?: number;

  // Additional Fields
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  response?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  qc_rejection_level?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  status_new?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  final_submit_new?: number;
}

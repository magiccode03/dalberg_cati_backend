/**
 * Interface for Call Detail response
 */
export interface ICallDetail {
  /** Interview ID */
  id: number;

  /** Caller ID (teleform_user_id) */
  caller_id: number;

  /** Caller Name */
  caller_name: string | null;

  /** Phone Number */
  phone: string;

  /** AC Code */
  ac_code: number | null;

  /** Call Time (IVR start time) */
  call_time: string | null;

  /** Call Received (1=Yes, 0=No) */
  call_received: number;

  /** IVR Duration (seconds) */
  ivr_duration: number | null;

  /** Talk Duration (seconds) */
  talk_duration: number | null;

  /** Audio File URL */
  audio: string | null;
}

/**
 * Interface for Call Detail paginated response
 */
export interface ICallDetailPaginated {
  data: ICallDetail[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}


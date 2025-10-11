/**
 * Project Setting Interfaces
 * TypeScript interfaces for Project Setting API
 */

export interface IProjectSettingUpdate {
  form_id: number;
  project_name: string;
  pm_ids: string; // Comma-separated IDs
  audio_qc_form_id: number;
  audio_re_qc_form_id: number;
  voice_broadcast_announcement_id: number;
}

export interface IProjectSetting {
  id: number;
  form_id: number;
  project_name: string;
  pm_ids: string;
  audio_qc_form_id: number;
  audio_re_qc_form_id: number;
  voice_broadcast_announcement_id: number;
  instance_loi: string;
  instance_audio1: string;
  instance_audio2: string;
  instance_audio3: string;
  quality_check_type: string;
  total_sample: number;
  ac_sample: number;
  pollingstation_sample: number;
  enumerator_sample: number;
  female_quota: number;
  ps_cricle_radius: number;
  survey_start_date: Date;
  survey_end_date: Date;
  qc_theme: number; // 1 => 'Light', 2 => 'Dark'
  client_theme: number; // 1 => 'Light', 2 => 'Dark'
  pmt_theme: number; // 1 => 'Light', 2 => 'Dark'
  quality_theme: number; // 1 => 'Light', 2 => 'Dark'
}

export interface IProjectSettingInstanceUpdate {
  instance_loi: string;
  instance_audio1: string;
  instance_audio2: string;
  instance_audio3: string;
  quality_check_type: string;
}

export interface IProjectSettingSampleUpdate {
  total_sample: number;
  ac_sample: number;
  pollingstation_sample: number;
  enumerator_sample: number;
  female_quota: number;
  ps_cricle_radius: number;
}

export interface IProjectSettingDatesUpdate {
  survey_start_date?: Date;
  survey_end_date?: Date;
}

export interface IProjectSettingRepository {
  getProjectSetting(): Promise<IProjectSetting | null>;
  updateProjectSetting(settings: IProjectSettingUpdate): Promise<boolean>;
  updateProjectSettingInstance(settings: IProjectSettingInstanceUpdate): Promise<boolean>;
  updateProjectSettingSample(settings: IProjectSettingSampleUpdate): Promise<boolean>;
  updateProjectSettingDates(settings: IProjectSettingDatesUpdate): Promise<boolean>;
}

export interface IProjectSettingService {
  getProjectSetting(): Promise<IProjectSetting | null>;
  updateProjectSetting(settings: IProjectSettingUpdate): Promise<boolean>;
  updateProjectSettingInstance(settings: IProjectSettingInstanceUpdate): Promise<boolean>;
  updateProjectSettingSample(settings: IProjectSettingSampleUpdate): Promise<boolean>;
  updateProjectSettingDates(settings: IProjectSettingDatesUpdate): Promise<boolean>;
}

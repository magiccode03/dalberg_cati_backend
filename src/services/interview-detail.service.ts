/**
 * Interview Detail Service
 * PRIMARY USED IN PMT DASHBOARD - Interview Detail business logic
 */

import { IInterviewDetailService, IInterviewDetailRepository, IInterviewDetailList, IInterviewDetail, IInterviewDetailFilter, IInterviewDetailSearch } from '@/interfaces/interview-detail.interfaces';

export class InterviewDetailService implements IInterviewDetailService {
  constructor(private interviewDetailRepository: IInterviewDetailRepository) {}

  async getInterviewList(searchParams: IInterviewDetailSearch): Promise<IInterviewDetailList> {
    return await this.interviewDetailRepository.getInterviewList(searchParams);
  }

  async getInterviewById(server_id: number, agency_id: number): Promise<IInterviewDetail | null> {
    return await this.interviewDetailRepository.getInterviewById(server_id, agency_id);
  }

  async getInterviewFilters(agency_id: number, ac_code?: number): Promise<IInterviewDetailFilter> {
    return await this.interviewDetailRepository.getInterviewFilters(agency_id, ac_code);
  }

  async getInterviewAudioFiles(server_id: number): Promise<{audio1?: string}> {
    return await this.interviewDetailRepository.getInterviewAudioFiles(server_id);
  }

  async getInterviewGPSData(server_id: number): Promise<{gps?: string, gps_lat?: number, gps_lng?: number, status?: number}> {
    return await this.interviewDetailRepository.getInterviewGPSData(server_id);
  }

  // Helper method to format interview data with computed properties
  formatInterviewData(interview: IInterviewDetail): IInterviewDetail {
    return {
      ...interview,
      // Add computed properties here if needed
      // audiolabel: this.getAudioLabel(interview.audio_qc_status),
      // audio1status: this.getAudio1Status(interview.audio1_status),
      // outcomelabel: this.getOutcomeLabel(interview.outcome_status),
      // statusvalue: this.getStatusValue(interview.status)
    };
  }

  // Helper method to get audio label
  private getAudioLabel(audioQcStatus: number): string {
    switch (audioQcStatus) {
      case 1: return 'Pass';
      case 2: return 'Fail';
      case 3: return 'Pending';
      case 4: return 'NA';
      default: return 'Unknown';
    }
  }

  // Helper method to get audio1 status
  private getAudio1Status(audio1Status?: number): string {
    if (!audio1Status) return 'N/A';
    
    const statusMap: { [key: number]: string } = {
      1: 'Survey Conversation can be heard',
      2: 'Complete Blank Audios',
      3: 'Irrelevant Audios',
      4: 'Only the Interviewer voice can be heard',
      5: 'Interviewer acting as respondent',
      6: 'Only Background voice',
      7: 'Inconclusive',
      8: 'Pre Recorded Audios'
    };
    
    return statusMap[audio1Status] || 'Unknown';
  }

  // Helper method to get outcome label
  private getOutcomeLabel(outcomeStatus: number): string {
    switch (outcomeStatus) {
      case 1: return 'Valid';
      case 2: return 'Rejected';
      case 3: return 'Under Review';
      default: return 'Unknown';
    }
  }

  // Helper method to get status value
  private getStatusValue(status: number): string {
    const statusMap: { [key: number]: string } = {
      10: 'Valid',
      20: 'Rejected',
      25: 'Rejected by QC',
      30: 'GPS Pending',
      40: 'Under QC',
      50: 'QC Passed',
      60: 'QC Failed',
      70: 'Re-QC',
      80: 'Final QC'
    };
    
    return statusMap[status] || 'Unknown';
  }

  // Helper method to get gender label
  getGenderLabel(gender: number): string {
    switch (gender) {
      case 1: return 'Male';
      case 2: return 'Female';
      case 3: return 'Other';
      default: return 'Unknown';
    }
  }
}

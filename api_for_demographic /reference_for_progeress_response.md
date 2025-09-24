Api Url
     GET /bh/poll202504/pmt/progress?report_days=all&type=progress&level=ac
JSON Response Schema
[
  {
    "ac_code": "1",
    "ac_name": "Valmiki Nagar",
    "pc_name": "Valmiki Nagar",
    "target_sample": 300,
    "interviewer": 4,
    "pscovered": 24,
    "total_interview": 330,
    "invalid": 2,
    "reject_auto": 3,
    "count_after_termination_and_rejection": 325,                  // total_interview - (invalid + reject_auto)
    "interview_gps_pending": 0,
    "interview_gps_reject": 0,
    "valid": 310,
    "failed": 14,                                                  // reject - reject_auto
    "under_qc": 1,                                                 // interview_in_qc + interview_in_qc_complete + interview_in_reqc + interview_in_reqc_complete
    "female_per": 25.7,                                            // Highlight if female_per < 40 on td tag 
    "without_phone_per": 28.5,                                     // Highlight if without_phone_per >= 50 on td tag
    "sc": 14.7,
    "sc_category_per": 4.5,                                        // Highlight if sc > 0 and (sc_category_per / sc) * 100 < 75  on td tag
    "muslim": 22,
    "muslim_category_per": 66.9,                                   // Highlight if muslim > 0 and (muslim_category_per / muslim) * 100 < 75 on td tag
    "age_18_24_per": 14.8,
    "age_50_above_per": 28.9
  },



Filter Parameters
All API endpoints accept these common filter parameters:
report_days: "All" | specific date range
type_of_report: "Quality Report" | “Progress Report”
level: "AC Level" | "PC Level" | "Polling Station Level" |”Interview level”
ac_code: string (optional, required for Polling Station Level and Interview level)


Api Request Url => 
GET /bh/poll202504/pmt/progress?report_days=all&type=quality&level=ac
Json Response =>
{
  "audioQCOptions_auto": {
    "1": "Survey Conversation can be heard",
    "2": "No Conversation",
    "3": "Irrelevant Conversation",
    "6": "Interviewer acting as respondent",
    "4": "Can hear the interviewer more than the respondent",
    "5": "The interviewer is asking questions mechanically"
  },
  "data": [
    {
      "ac_code": "101",                        // AC code
      "ac_name": "AC Name Example",            // AC name
      "pc_name": "PC Name Example",            // Parent PC name
      "target_sample": 200,                    // Target sample size
      "interviewer": 10,                       // No. of interviewers
      "total_interview": 150,                  // Total interviews done
      "valid": 120,                            // Valid interviews
      "without_phone_per": 30,                 // 
      "assign_to_audioqc": 100,                // Interviews assigned to audio QC
      "under_qc": 60,                          // In QC process (interview_in_qc + interview_in_qc_complete + interview_in_reqc + interview_in_reqc_complete)
      "failed": 15,                            // Failed after QC (reject - reject_auto)
      "reject_auto": 5,                        // Auto rejected by system
      "reject_short": 3,                       // Short interviews rejected
      "reject_duplicatephone": 2,              // Duplicate phone interviews rejected
      "reject_qc_audio": 10,                   // Total audio QC rejections
      "reject_qc_audio_1": 2,                  // "Survey Conversation can be heard"
      "reject_qc_audio_2": 1,                  // "No Conversation"
      "reject_qc_audio_3": 3,                  // "Irrelevant Conversation"
      "reject_qc_audio_6": 1,                  // "Interviewer acting as respondent"
      "reject_qc_audio_4": 2,                  // "Can hear the interviewer more than the respondent"
      "reject_qc_audio_5": 1,                  // "The interviewer is asking questions mechanically"
      "reject_rta": 4                          // N+W+RTA Fail count
    }
  ]
}


]


APi Request =>
GET /bh/poll202504/pmt/progress?report_days=all&type=quality&level=pc

[
  {
    "sr_no": 1, // Serial number
    "pc_code": "1", // Parliamentary Constituency code
    "pc_name": "Valmiki Nagar", // Parliamentary Constituency name
    "target_sample": 300, // Target sample size
    "interviewer": 17, // No of Interviewers Worked
    "total_interview": 2325, // Completed Interviews
    "valid": 1940, // Pass Interviews
    "valid_without_phone_per": 38.9, // % Of Valid Interviews Without Phone Number
    "assign_to_audioqc": 2231, // Assigned To Audio
    "under_qc": 43, // interview_in_qc + interview_in_qc_complete + interview_in_reqc + interview_in_reqc_complete
    "reject": 309, // Fail Interviews
    "reject_auto": 61, // System Fail
    "reject_short": 61, // Short Interviews Fail
    "reject_duplicatephone": 0, // Duplicate Mobile Number
    "reject_qc_audio": 174, // Audio Fail
    "reject_rta": 74 // N+W+RTA Fail
  }
]


Request Api =>
GET /bh/poll202504/pmt/progress?report_days=all&type=quality&level=ps&ac_code=1

[
  {
    "sr_no": 1, // Serial number
    "polling_station_name": "104. Utkrmit Madhy, Panchangva, Purbi Bhag (1_104)", // Polling Station Name
    "polling_station_no": "1_104", // Polling Station Number
    "ac_name": "Valmiki Nagar (1)", // AC Name
    "ac_code": "1", // AC Code
    "target_sample": 13, // Target sample size
    "interviewer": 1, // No of Interviewers Worked
    "total_interview": 13, // Completed Interviews
    "valid": 13, // Pass Interviews
    "valid_without_phone_per": 38.5, // % Of Pass Interviews Without Phone Number 
    "assign_to_audioqc": 13, // Assigned To Audio
    "under_qc": 0, // Under QC Interview (interview_in_qc + interview_in_qc_complete + interview_in_reqc + interview_in_reqc_complete)
    "reject": 0, // Fail Interviews
    "reject_auto": 0, // System Fail
    "reject_short": 0, // Short Interviews
    "reject_duplicatephone": 0, // Duplicate Mobile Number
    "reject_qc_audio": 0, // Audio Fail
    "reject_rta": 0 // N+W+RTA Fail
  }
]


Request Api =>
GET /bh/poll202504/pmt/progress?report_days=all&type=quality&level=interviewer&ac_code=1

[
  {
    "sr_no": 1, // Serial number
    "interviewer_id": "101", // Interviewer ID
    "total_interview": 138, // Completed Interviews
    "valid": 128, // Pass Interviews
    "valid_without_phone_per": 32, // % Of Pass Interviews Without Phone Number 
    "assign_to_audioqc": 138, // Assigned To Audio
    "under_qc": 1, // Under QC Interviews (interview_in_qc+interview_in_qc_complete+interview_in_reqc+interview_in_reqc_complete)
    "reject": 9, // Fail Interviews
    "reject_auto": 3, // System Fail
    "reject_short": 0, // Short Interviews Fail
    "reject_duplicatephone": 0, // Duplicate Mobile Number
    "reject_qc_audio": 7, // Audio Fail
    "reject_qc_audio_1": 4, // Survey Conversation can be heard
    "reject_qc_audio_2": 2, // No Conversation
    "reject_qc_audio_3": 0, // Irrelevant Conversation
    "reject_qc_audio_6": 0, // Interviewer acting as respondent
    "reject_qc_audio_4": 1, // Can hear the interviewer more than the respondent
    "reject_qc_audio_5": 0, // The interviewer is asking questions mechanically
    "reject_rta": 2, // N+W+RTA Fail
    "rejection_per": 6.5 // Rejection % (calculated as (reject / total_interview) * 100)
  }
]


Request Api =>
GET /bh/poll202504/pmt/progress?report_days=all&type=progress&level=interviewer&ac_code=1
response=>
[
  {
    "sr_no": 1, // Serial number
    "interviewer_id": "101", // Interviewer ID
    "no_of_ac": 1, // No of AC Covered
    "pscovered": 13, // PS Covered
    "total_interview": 138, // Completed Interviews
    "invalid": 0, // Terminated Interviews
    "reject_auto": 0, // System Rejections
    "counts_after_invalid_and_auto_reject": 138, // Counts after Terminated and System Rejection (calculated as total_interview - (invalid + reject_auto))
    "valid": 128, // Passed
    "reject": 9, // Failed
    "under_qc": 1, // Under QC (sum of interview_in_qc + interview_in_qc_complete + interview_in_reqc +interview_in_reqc_complete)
    "female_per": 32.6, // % Of Female Interviews < 40 color on td tag
    "no_of_day": 7, // No of Days Worked
    "without_audio": 1, // No of Interviews Without Audio
    "average_per_day": 20, // Average Per Day
    "min_achivement": 8, // Lowest Achievement
    "max_achivement": 35, // Highest Achievement
    "without_phone_per": 32.6, // % condition if without_phone_per >=50 on level color 
    "sc_category_per": 0, // % Of Interviews Mentioned As SC
    "muslim_category_per": 69.8, // % Of Interviews Mentioned As Muslims
    "age_18_24_per": 10.9, // % Of Interviews Under The Age Of (18-24)
    "age_50_above_per": 38.8, // % Of Interviews Under The Age Of (50+)
    "rejection_per": 6.5 // % Of Rejection (calculated as ((reject + invalid) / total_interview) * 100)
  }
]


Api url=>
GET /bh/poll202504/pmt/progress?report_days=all&type=progress&level=ps&ac_code=1`
Response=>
[
  {
    "sr_no": 1, // Serial number
    "polling_station_name": "104. Utkrmit Madhy, Panchangva, Purbi Bhag (1_104)", // Polling Station Name
    "polling_station_no": "1_104", // Polling Station Number
    "ac_name": "Valmiki Nagar (1)", // AC Name
    "target_sample": 13, // Target sample size
    "interviewer": 1, // No of Interviewers Worked
    "total_interview": 13, // Completed Interviews
    "invalid": 0, // Terminated Interviews
    "reject_auto": 0, // System Rejections
    "counts_after_invalid_and_auto_reject": 13, // Counts after Terminated and System Rejection (calculated as total_interview - (invalid + reject_auto))
    "valid": 13, // Passed
    "reject": 0, // Failed
    "under_qc": 0, // Under QC (sum of  interview_in_qc +interview_in_qc_complete+interview_in_reqc+interview_in_reqc_complete)
    "female_per": 15.4, // % Of Female Interviews
    "without_phone_per": 38.5, // % Of Interviews Without Phone Number 
    "sc_category_per": 53.8, // % Of Interviews Mentioned As SC
    "muslim_category_per": 30.8, // % Of Interviews Mentioned As Muslims 
    "age_18_24_per": 0, // % Of Interviews Under The Age Of (18-24)
    "age_50_above_per": 69.2 // % Of Interviews Under The Age Of (50+) 
  }
]


Api url=>
GET /bh/poll202504/pmt/progress?report_days=all&type=progress&level=pc
Json schema response

[
  {
    "sr_no": 1, // Serial number
    "pc_code": "1", // PC Code
    "pc_name": "Valmiki Nagar", // PC Name
    "target_sample": 300, // Target sample size
    "interviewer": 17, // No of Interviewers Worked
    "pscovered": 144, // PS Covered
    "total_interview": 2325, // Completed Interviews
    "invalid": 33, // Terminated Interviews
    "reject_auto": 61, // System Rejections
    "counts_after_invalid_and_auto_reject": 2231, // Counts after Terminated and System Rejection (calculated as total_interview - (invalid + reject_auto))
    "valid": 1940, // Passed
    "reject": 248, // Failed
    "under_qc": 43, // Under QC (sum of * interview_in_qc +interview_in_qc_complete +interview_in_reqc + interview_in_reqc_complete)
    "female_per": 34.8, 
    "without_phone_per": 33.9,
    "sc_category_per": 6.6, // % Of Interviews Mentioned As SC (calculated as (interviews mentioned as SC / total interviews) * 100)
    "muslim_category_per": 22, 
    "age_18_24_per": 13.4, 
    "age_50_above_per": 22.4 
  }
]



Filter Options
Report Days
all: All Days
today,Yesterday etc
Type of Report
Quality Report
Progress Report
Level
AC Level view
 PC Level view
Polling Station Level view
Interview Level
AC Code Filter (for Polling Station Level)
Required when level=ps
Format: String (e.g., "1" for Valmiki Nagar)
Used to filter polling stations for a specific AC




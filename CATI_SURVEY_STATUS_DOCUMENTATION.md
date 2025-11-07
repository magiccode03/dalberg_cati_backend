# CATI Survey Status Documentation

## Overview
This document provides a comprehensive guide to the CATI (Computer-Assisted Telephone Interviewing) survey status system, including status transitions, scenarios, and business logic.

## Status Definitions

### Final Submit Values
| Value | Description |
|-------|-------------|
| 0 | Initial |
| 1 | By user Submit |
| 2 | By user Call Drop |
| 3 | By system (Default) |

### Status (Auto) Values
| Value | Description | Notes |
|-------|-------------|-------|
| 0 | Default | Initial state |
| 1 | Call Initiate | Call has been initiated |
| 2 | Final Submit (Successful) | Survey completed successfully |
| 3 | Draft | Between consent and registered voter validation |
| 4 | Partial Submit | Incomplete submission |
| 5 | Ineligible | Respondent doesn't meet criteria |
| 6 | Terminated | Call/survey terminated |
| 7 | Draft Pre Consent | Before consent validation |

### Status On Submit Values
| Value | Description |
|-------|-------------|
| 1 | API Successful |
| 2 | Final Submit (Successful) |
| 3 | Draft |
| 5 | Ineligible |
| 6 | Terminated |
| 7 | Draft Pre Consent |

## Status Flow Scenarios

### 1. API Successful
- **Final Submit**: 0
- **Status (Auto)**: 1
- **Status On Submit**: 1
- **Scenario**: API Successful
- **Conditions**: `q_call_drop=1`

### 2. Number Status Issues
#### Number Status = 3 (Call Not Received)
- **Final Submit**: 1
- **Status (Auto)**: 6
- **Status On Submit**: 6
- **Scenario**: `number_status=3`
- **Result**: Terminated

#### Number Status ≠ 3
- **Final Submit**: 3
- **Status (Auto)**: 7
- **Status On Submit**: 7
- **Scenario**: `number_status!=3`
- **Result**: Draft Pre Consent

### 3. Call Ring Status
#### Call Ring Status = 1
- **Final Submit**: 3
- **Status (Auto)**: 7
- **Status On Submit**: 7
- **Scenario**: `call_ring_status=1`
- **Result**: Draft Pre Consent

#### Call Ring Status = 2
- **Final Submit**: 1
- **Status (Auto)**: 6
- **Status On Submit**: 6
- **Scenario**: `call_ring_status=2`
- **Result**: Terminated

### 4. Call Not Ring Issues
- **Final Submit**: 1
- **Status (Auto)**: 6
- **Status On Submit**: 6
- **Scenario**: `call_not_ring=any`
- **Result**: Terminated

### 5. Question Call Status
#### Q Call Status = 1
- **Final Submit**: 3
- **Status (Auto)**: 7
- **Status On Submit**: 7
- **Scenario**: `q_call_status=1`
- **Result**: Draft Pre Consent

#### Q Call Status ≠ 1
- **Final Submit**: 1
- **Status (Auto)**: 6
- **Status On Submit**: 6
- **Scenario**: `q_call_status!=1`
- **Result**: Terminated
- **Additional Conditions**: `form_submit=1 and status=6`

### 6. Consent Validation
#### Consent = 1 (Given)
- **Final Submit**: 3
- **Status (Auto)**: 3
- **Status On Submit**: (Empty)
- **Scenario**: `consent=1`
- **Result**: Draft
- **Additional Conditions**: `q_call_drop=1 final_submit=1 status=5`

#### Consent = 2 (Not Given)
- **Final Submit**: 1
- **Status (Auto)**: 5
- **Status On Submit**: (Empty)
- **Scenario**: `consent=2`
- **Result**: Ineligible

### 7. Age Validation
#### Age ≥ 18
- **Final Submit**: 3
- **Status (Auto)**: 3
- **Status On Submit**: (Empty)
- **Scenario**: `resp_age>=18`
- **Result**: Draft

#### Age < 18
- **Final Submit**: 1
- **Status (Auto)**: 5
- **Status On Submit**: (Empty)
- **Scenario**: `resp_age<18`
- **Result**: Ineligible

### 8. Voter Registration Validation
#### Registered Voter = 1 (Yes)
- **Final Submit**: 3
- **Status (Auto)**: 3
- **Status On Submit**: (Empty)
- **Scenario**: `resp_registered_voter=1`
- **Result**: Draft

#### Registered Voter = 2 (No)
- **Final Submit**: 1
- **Status (Auto)**: 5
- **Status On Submit**: (Empty)
- **Scenario**: `resp_registered_voter=2`
- **Result**: Ineligible

### 9. Survey Completion
#### Any Question Except Thanks Future
- **Final Submit**: 3
- **Status (Auto)**: 3
- **Status On Submit**: (Empty)
- **Scenario**: `any_question except thanks_future`
- **Result**: Draft
- **Additional Conditions**: `q_call_drop=1 final_submit=1 status=4`

#### Thanks Future = Any
- **Final Submit**: 1
- **Status (Auto)**: 2
- **Status On Submit**: (Empty)
- **Scenario**: `thanks_future = any`
- **Result**: Final Submit (Successful)

## Business Rules

### Nightly Processing
1. **Draft Status (3)**: Between consent and registered voter validation, records with status = 3 become status = 5 (Ineligible) every night
2. **Draft Pre Consent Status (7)**: Before consent validation, records with status = 7 become status = 6 (Terminated) every night

### Status Transition Rules
1. **Successful Completion**: Only when `thanks_future` is answered
2. **Ineligible**: When age < 18, not registered voter, or consent not given
3. **Terminated**: When call issues occur (not ringing, number issues, etc.)
4. **Draft**: When survey is partially completed but not finished

### Call Drop Handling
- `q_call_drop=1` triggers specific status transitions
- Form submission with status = 6 results in termination
- Final submit = 1 with status = 5 results in ineligible status

## API Integration Points

### Status Update Triggers
1. **API Successful**: Sets status to 1 (Call Initiate)
2. **Form Submission**: Validates and updates status based on responses
3. **Call Drop**: Handles termination scenarios
4. **Nightly Processing**: Automatically updates draft statuses

### Validation Sequence
1. Number status validation
2. Call ring status validation
3. Consent validation
4. Age validation
5. Voter registration validation
6. Survey completion validation

## Error Handling

### Common Scenarios
- **Call not received**: Status 6 (Terminated)
- **Number not reachable**: Status 6 (Terminated)
- **Incomplete surveys**: Status 3 (Draft) or 4 (Partial Submit)
- **Ineligible respondents**: Status 5 (Ineligible)

### Recovery Mechanisms
- Draft statuses are automatically processed nightly
- Partial submissions can be resumed
- Terminated calls can be retried with new numbers

## Monitoring and Analytics

### Key Metrics
- **Success Rate**: Status 2 (Final Submit Successful)
- **Ineligible Rate**: Status 5 (Ineligible)
- **Termination Rate**: Status 6 (Terminated)
- **Draft Rate**: Status 3 (Draft)

### Status Distribution
- Monitor status distribution across ACs
- Track status transitions
- Identify bottlenecks in the survey process

## Implementation Notes

### Database Fields
- `final_submit`: How the survey was submitted
- `status`: Current survey status
- `number_status`: Call connection status
- `call_ring_status`: Ring status
- `call_not_ring`: Call failure reasons
- `q_call_status`: Question call status
- `consent`: Respondent consent
- `resp_age`: Respondent age
- `resp_registered_voter`: Voter registration status
- `thanks_future`: Survey completion indicator

### Validation Logic
- Sequential validation with early termination
- Age and voter registration are mandatory
- Consent is required for survey continuation
- Thanks future question indicates successful completion

## Troubleshooting

### Common Issues
1. **Status not updating**: Check validation sequence
2. **Draft statuses**: Verify nightly processing
3. **Termination issues**: Check call quality metrics
4. **Ineligible rates**: Review age and voter registration data

### Debug Steps
1. Check `final_submit` value
2. Verify `status` transitions
3. Review validation conditions
4. Monitor nightly processing logs

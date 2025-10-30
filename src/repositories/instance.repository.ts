import { executeAnalyticsQueryOne } from '@/database/analytics';
import { logger } from '@/utils/logger';
import { IInstanceData, IInstanceRepository } from '@/interfaces/instance.interfaces';
import { executeAnalyticsQuery } from '@/database/analytics';

export class InstanceRepository implements IInstanceRepository {
  /**
   * Get instance by server_id from bh202504.instance table
   */
  async getInstanceByServerId(serverId: number): Promise<IInstanceData | null> {
    try {
      logger.debug('Instance Repository: Fetching instance', { serverId });

      const query = `
        SELECT 
          serial_no,
          DeviceId,
          StartTime,
          EndTime,
          form_name,
          gp_sec1,
          spd_sec1_iden,
          gp_sec_a,
          spd_sec_a_iden,
          ac_code,
          ac_name,
          pc_name,
          pc_code,
          district_name,
          district_code,
          region_name,
          region_code,
          mla_name,
          mp_name,
          bye_poll,
          gps_boundary,
          survey_date,
          day_no,
          week_no,
          ac_code_week_no,
          user_name,
          work_week,
          lot_no,
          ps_name,
          spd_ps_data,
          rt_polling_station_no,
          rt_polling_station_english,
          rt_gps_coordinates,
          rt_booster,
          sample_type,
          locality,
          spd_distance,
          distance,
          locality_original,
          spd_int_name,
          int_name,
          int_id,
          int_no,
          spd_sup_name,
          sup_name,
          sup_id,
          gp_sec2,
          consent_info,
          consent,
          gp_sec3,
          resp_age,
          resp_registered_voter,
          resp_gender,
          q4_1, q4_2, q4_3, q4_4, q4_5, q4_44, q4_oth,
          end_gp_consent,
          gp_sec4,
          q5, q5_oth, q5_ind,
          q6, q6_oth, q6_ind,
          q7, q7_oth, q7_ind,
          q8, q8_oth, q8_ind,
          q9, q9_oth, q9_ind,
          q10_1, q10_2, q10_3, q10_4, q10_5, q10_44, q10_99, q10_oth,
          q11_1, q11_2, q11_3, q11_4, q11_5, q11_6, q11_7, q11_8, q11_9, 
          q11_11, q11_13, q11_14, q11_15, q11_44, q11_99, q11_oth,
          q12_1, q12_2, q12_3, q12_5, q12_6, q12_7, q12_8, q12_9, 
          q12_11, q12_12, q12_14, q12_44, q12_99, q12_oth,
          q13_2, q13_3, q13_4, q13_5, q13_6, q13_7, q13_8, q13_9, 
          q13_10, q13_11, q13_12, q13_13, q13_44, q13_oth,
          gp_sec5,
          q14, q15,
          spd_q16, q16, q16_a, q16_b,
          q17, q17_oth,
          q18,
          q19, q19_oth,
          gp_sec6,
          resp_religion, resp_religion_oth,
          resp_social_cat,
          resp_caste_jati, resp_caste_jati_oth,
          resp_female_edu, resp_male_edu,
          resp_occupation,
          resp_name, resp_mobile, resp_mobile_no,
          thanks_future,
          end_gp_sec_a,
          user_id,
          form_id,
          form_version,
          server_id,
          server_time,
          app_version,
          app_id,
          app_sno,
          open_count,
          duration,
          duration_mins,
          gps,
          meta,
          gps_lat,
          gps_lng,
          gps_accuracy,
          audit,
          audio1,
          audio1_duration,
          instance_status,
          survey_day
        FROM instance
        WHERE server_id = ?
      `;

      const instance = await executeAnalyticsQueryOne<IInstanceData>(query, [serverId]);

      if (!instance) {
        logger.info('Instance Repository: Instance not found', { serverId });
        return null;
      }

      logger.info('Instance Repository: Instance retrieved successfully', { 
        serverId,
        ac_code: instance.ac_code,
        form_name: instance.form_name
      });

      return instance;
    } catch (error) {
      logger.error('Instance Repository: Error fetching instance', { serverId, error });
      throw error;
    }
  }

  /**
   * Update instance by server_id - updates only provided fields
   */
  async updateInstanceByServerId(serverId: number, data: Partial<IInstanceData>): Promise<IInstanceData | null> {
    try {
      logger.debug('Instance Repository: Updating instance', { serverId });

      // Build dynamic update set using allowed columns
      const allowedColumns: Array<keyof IInstanceData> = [
        'serial_no','DeviceId','StartTime','EndTime','form_name','gp_sec1','spd_sec1_iden','gp_sec_a','spd_sec_a_iden',
        'ac_code','ac_name','pc_name','pc_code','district_name','district_code','region_name','region_code','mla_name','mp_name','bye_poll','gps_boundary','survey_date','day_no','week_no','ac_code_week_no','user_name','work_week','lot_no','ps_name','spd_ps_data','rt_polling_station_no','rt_polling_station_english','rt_gps_coordinates','rt_booster','sample_type','locality','spd_distance','distance','locality_original','spd_int_name','int_name','int_id','int_no','spd_sup_name','sup_name','sup_id','gp_sec2','consent_info','consent','gp_sec3','resp_age','resp_registered_voter','resp_gender',
        'q4_1','q4_2','q4_3','q4_4','q4_5','q4_44','q4_oth','end_gp_consent','gp_sec4','q5','q5_oth','q5_ind','q6','q6_oth','q6_ind','q7','q7_oth','q7_ind','q8','q8_oth','q8_ind','q9','q9_oth','q9_ind','q10_1','q10_2','q10_3','q10_4','q10_5','q10_44','q10_99','q10_oth','q11_1','q11_2','q11_3','q11_4','q11_5','q11_6','q11_7','q11_8','q11_9','q11_11','q11_13','q11_14','q11_15','q11_44','q11_99','q11_oth','q12_1','q12_2','q12_3','q12_5','q12_6','q12_7','q12_8','q12_9','q12_11','q12_12','q12_14','q12_44','q12_99','q12_oth','q13_2','q13_3','q13_4','q13_5','q13_6','q13_7','q13_8','q13_9','q13_10','q13_11','q13_12','q13_13','q13_44','q13_oth','gp_sec5','q14','q15','spd_q16','q16','q16_a','q16_b','q17','q17_oth','q18','q19','q19_oth','gp_sec6','resp_religion','resp_religion_oth','resp_social_cat','resp_caste_jati','resp_caste_jati_oth','resp_female_edu','resp_male_edu','resp_occupation','resp_name','resp_mobile','resp_mobile_no','thanks_future','end_gp_sec_a',
        'user_id','form_id','form_version','server_time','app_version','app_id','app_sno','open_count','duration','duration_mins','gps','meta','gps_lat','gps_lng','gps_accuracy','audit','audio1','audio1_duration','instance_status','survey_day'
      ];

      const setParts: string[] = [];
      const params: any[] = [];

      for (const key of allowedColumns) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
          setParts.push(`${key} = ?`);
          // @ts-ignore - values can be string | number | null
          params.push((data as any)[key]);
        }
      }

      if (setParts.length === 0) {
        logger.info('Instance Repository: No fields to update');
        return await this.getInstanceByServerId(serverId);
      }

      const updateQuery = `
        UPDATE instance
        SET ${setParts.join(', ')}
        WHERE server_id = ?
      `;
      params.push(serverId);

      await executeAnalyticsQuery(updateQuery, params);

      // Return updated row
      return await this.getInstanceByServerId(serverId);
    } catch (error) {
      logger.error('Instance Repository: Error updating instance', { serverId, error });
      throw error;
    }
  }
}


import * as fs from 'fs';
import * as path from 'path';
import { logger } from './logger';

interface FormFieldConfig {
  type: string;
  label: string;
  tag: string;
  options?: Array<{
    label: string;
    value: string;
    tag: string;
  }>;
  rules?: {
    clearFields?: {
      [key: string]: string[] | {
        condition: string;
        fields: string[];
      };
    };
    showFields?: {
      [key: string]: string[] | {
        condition: string;
        fields: string[];
      };
    };
  };
}

type FormConfig = FormFieldConfig[];

export class FormConfigService {
  private static configCache: Map<string, FormConfig> = new Map();

  /**
   * Load form configuration for a specific language
   */
  private static loadConfig(language: string): FormConfig | null {
    // Check cache first
    if (this.configCache.has(language)) {
      return this.configCache.get(language)!;
    }

    try {
      const configPath = path.join(
        process.cwd(),
        'tele-form-jsons',
        `form-${language}-config.json`
      );

      if (!fs.existsSync(configPath)) {
        logger.warn(`Form config not found for language: ${language}`, { configPath });
        return null;
      }

      const configContent = fs.readFileSync(configPath, 'utf-8');
      const config: FormConfig = JSON.parse(configContent);
      
      // Cache the config
      this.configCache.set(language, config);
      
      logger.debug(`Form config loaded for language: ${language}`, { fieldCount: config.length });
      return config;
    } catch (error) {
      logger.error(`Error loading form config for language: ${language}`, { error });
      return null;
    }
  }

  /**
   * Find option tag for a given field value
   * Handles both single values and arrays (for checkbox fields)
   */
  private static findOptionTag(config: FormConfig, fieldTag: string, fieldValue: string | string[]): string | null {
    const fieldConfig = config.find(f => f.tag === fieldTag);
    if (!fieldConfig || !fieldConfig.options) {
      return null;
    }

    // Handle array values (checkbox fields)
    if (Array.isArray(fieldValue)) {
      // For checkbox fields, we need to check if any of the selected values match
      // Return the first matching option tag
      for (const val of fieldValue) {
        const option = fieldConfig.options.find(opt => opt.value === String(val));
        if (option) {
          return option.tag;
        }
      }
      return null;
    }

    // Handle single value
    const option = fieldConfig.options.find(opt => opt.value === String(fieldValue));
    return option?.tag || null;
  }

  /**
   * Map form config field names to database column names
   */
  private static mapFieldNameToDatabase(fieldName: string): string {
    const fieldMapping: { [key: string]: string } = {
      'call_reschedule': 'call_reschedule_datetime'
    };
    return fieldMapping[fieldName] || fieldName;
  }

  /**
   * Get alternative option tags (for compatibility with config variations)
   */
  private static getAlternativeOptionTags(optionTag: string): string[] {
    const alternatives: { [key: string]: string[] } = {
      'opt_call_not_received': ['opt_wrong_number'], // Some configs use opt_wrong_number instead
      'opt_wrong_number': ['opt_call_not_received']
    };
    return alternatives[optionTag] || [];
  }

  /**
   * Evaluate a condition string (e.g., "value < 18", "value >= 18")
   */
  private static evaluateCondition(condition: string, value: any): boolean {
    try {
      // Replace "value" with the actual value
      const conditionStr = condition.replace(/value/g, String(value));
      
      // Evaluate the condition safely
      // Note: Using Function constructor for evaluation - in production, consider a safer evaluator
      return new Function('return ' + conditionStr)();
    } catch (error) {
      logger.warn(`Error evaluating condition: ${condition}`, { value, error });
      return false;
    }
  }

  /**
   * Apply conditional clearing rules based on form configuration
   * @param validColumns - Optional set of valid database column names to filter invalid fields
   */
  static applyConditionalClearing(
    data: any,
    existingData: any,
    language: string = 'english',
    validColumns?: Set<string>
  ): any {
    // Normalize language to config file name format
    const langMap: { [key: string]: string } = {
      'english': 'en',
      'en': 'en',
      'bengali': 'bn',
      'bn': 'bn',
      'hindi': 'hi',
      'hi': 'hi'
    };

    const configLang = langMap[language.toLowerCase()] || 'en';
    const config = this.loadConfig(configLang);

    if (!config) {
      logger.warn('Form config not available, skipping conditional clearing', { language, configLang });
      return { ...data };
    }

    const result = { ...data };
    const fieldsToClear = new Set<string>();

    // Process each field in the update data
    for (const [fieldTag, fieldValue] of Object.entries(data)) {
      if (fieldValue === undefined || fieldValue === null) {
        continue;
      }

      const fieldConfig = config.find(f => f.tag === fieldTag);
      if (!fieldConfig || !fieldConfig.rules || !fieldConfig.rules.clearFields) {
        continue;
      }

      const clearFields = fieldConfig.rules.clearFields;

      // Handle option tag-based clearing (e.g., "opt_ringing")
      // Note: options can be an array or a string reference (e.g., "party_2021_q5.[ac_code]")
      // Only process if options is actually an array
      if (fieldConfig.options && Array.isArray(fieldConfig.options)) {
        // Handle array values (checkbox fields) - check all selected options
        if (Array.isArray(fieldValue)) {
          for (const val of fieldValue) {
            const optionTag = this.findOptionTag(config, fieldTag, val);
            if (optionTag) {
              // Check primary option tag
              if (clearFields[optionTag]) {
                const fieldsToClearForOption = clearFields[optionTag];
                if (Array.isArray(fieldsToClearForOption)) {
                  fieldsToClearForOption.forEach(field => {
                    // Map field name to database column name
                    const dbFieldName = this.mapFieldNameToDatabase(field);
                    fieldsToClear.add(dbFieldName);
                  });
                }
              } else {
                // Check alternative option tags (for compatibility)
                const alternativeTags = this.getAlternativeOptionTags(optionTag);
                for (const altTag of alternativeTags) {
                  if (clearFields[altTag]) {
                    const fieldsToClearForOption = clearFields[altTag];
                    if (Array.isArray(fieldsToClearForOption)) {
                      fieldsToClearForOption.forEach(field => {
                        // Map field name to database column name
                        const dbFieldName = this.mapFieldNameToDatabase(field);
                        fieldsToClear.add(dbFieldName);
                      });
                    }
                    break; // Use first matching alternative
                  }
                }
              }
            }
          }
        } else {
          // Handle single value
          const optionTag = this.findOptionTag(config, fieldTag, fieldValue as string);
          if (optionTag) {
            // Check primary option tag
            if (clearFields[optionTag]) {
              const fieldsToClearForOption = clearFields[optionTag];
              if (Array.isArray(fieldsToClearForOption)) {
                fieldsToClearForOption.forEach(field => {
                  // Map field name to database column name
                  const dbFieldName = this.mapFieldNameToDatabase(field);
                  fieldsToClear.add(dbFieldName);
                });
              }
            } else {
              // Check alternative option tags (for compatibility)
              const alternativeTags = this.getAlternativeOptionTags(optionTag);
              for (const altTag of alternativeTags) {
                if (clearFields[altTag]) {
                  const fieldsToClearForOption = clearFields[altTag];
                  if (Array.isArray(fieldsToClearForOption)) {
                    fieldsToClearForOption.forEach(field => {
                      // Map field name to database column name
                      const dbFieldName = this.mapFieldNameToDatabase(field);
                      fieldsToClear.add(dbFieldName);
                    });
                  }
                  break; // Use first matching alternative
                }
              }
            }
          }
        }
      }

      // Handle value condition-based clearing (e.g., "age_validation": { condition: "value < 18", fields: [...] })
      for (const [ruleKey, ruleValue] of Object.entries(clearFields)) {
        if (typeof ruleValue === 'object' && !Array.isArray(ruleValue) && 'condition' in ruleValue) {
          const condition = ruleValue.condition;
          const conditionFields = ruleValue.fields;
          
          if (this.evaluateCondition(condition, fieldValue)) {
            conditionFields.forEach(field => {
              // Map field name to database column name
              const dbFieldName = this.mapFieldNameToDatabase(field);
              fieldsToClear.add(dbFieldName);
            });
          }
        }
      }
    }

    // Add dependent field clearing: if q9 or q10 are cleared (either by rules or explicitly null), also clear q8
    // q8 is the parent field that q9 and q10 depend on
    const q9ShouldBeCleared = fieldsToClear.has('q9') || (data['q9'] === null);
    const q10ShouldBeCleared = fieldsToClear.has('q10') || (data['q10'] === null);
    
    if (q9ShouldBeCleared || q10ShouldBeCleared) {
      // Remove q8 from fieldsToClear if it was added by config rules (we handle it as a dependency)
      fieldsToClear.delete('q8');
      // Now add it back as a dependency (this ensures it's cleared even if explicitly provided)
      fieldsToClear.add('q8');
      logger.debug('Adding q8 to clear list because q9 or q10 are being cleared', {
        q9ShouldBeCleared,
        q10ShouldBeCleared,
        q9InPayload: 'q9' in data,
        q10InPayload: 'q10' in data,
        q9InClearList: fieldsToClear.has('q9'),
        q10InClearList: fieldsToClear.has('q10')
      });
    }

    // Set all cleared fields to null - but only if they're not explicitly provided with non-null values
    // Filter out invalid columns if validColumns is provided
    fieldsToClear.forEach(field => {
      // Skip if field is not in valid columns (if validation set is provided)
      if (validColumns && !validColumns.has(field)) {
        logger.warn(`Skipping invalid column from clearing rules: ${field}`, {
          validColumnsProvided: true,
          field
        });
        return;
      }

      // IMPORTANT: If the field is explicitly provided in the payload with a non-null value,
      // DO NOT clear it - respect the user's input
      // EXCEPTION: For q8, if it's being cleared because q9 or q10 are cleared, we should clear it
      // even if it has a value (since q9/q10 depend on q8)
      const isQ8Dependency = field === 'q8' && (q9ShouldBeCleared || q10ShouldBeCleared);
      
      if (!isQ8Dependency && field in data && data[field] !== null && data[field] !== undefined) {
        // Field is explicitly provided with a non-null value - do not clear
        logger.debug(`Skipping clear for field with explicit value: ${field}`, {
          value: data[field]
        });
        return;
      }

      // Clear the field (set to null)
      result[field] = null;
    });

    if (fieldsToClear.size > 0) {
      logger.debug('Applied conditional clearing', {
        language,
        clearedFields: Array.from(fieldsToClear),
        updatedFields: Object.keys(data),
        totalFieldsToClear: fieldsToClear.size
      });
    }

    return result;
  }
}


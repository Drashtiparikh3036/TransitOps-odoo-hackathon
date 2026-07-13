/**
 * services/settings/SettingsService.js
 * Business logic for the application settings module.
 * No SQL here — delegates to SettingsRepository.
 */

import settingsRepository from '../../repositories/settings/SettingsRepository.js';
import { createAuditLog } from '../../middleware/auditLog.js';
import { AUDIT_ACTION } from '../../constants/status.js';
import { MESSAGES } from '../../constants/messages.js';
import { AppError } from '../../utils/AppError.js';

export class SettingsService {
  /**
   * Get all public settings as a flat key-value map.
   * Safe to call without authentication.
   * @returns {Promise<object>} { key: value, ... }
   */
  async getPublicSettings() {
    const settings = await settingsRepository.findPublic();
    return this.#toKeyValueMap(settings);
  }

  /**
   * Get all settings (admin/manager only).
   * @returns {Promise<Array>}
   */
  async getAllSettings() {
    return settingsRepository.findAll();
  }

  /**
   * Get settings by group name.
   * @param {string} groupName
   * @returns {Promise<Array>}
   */
  async getSettingsByGroup(groupName) {
    return settingsRepository.findByGroup(groupName);
  }

  /**
   * Update a single setting by its key.
   * @param {string}  key       - The setting_key (e.g. 'company.name')
   * @param {*}       value     - New value
   * @param {number}  updatedBy - User ID performing the update
   * @returns {Promise<void>}
   */
  async updateSetting(key, value, updatedBy) {
    const existing = await settingsRepository.findByKey(key);
    if (!existing) {
      throw AppError.notFound(`Setting '${key}' does not exist`, 'SETTING_NOT_FOUND');
    }

    await settingsRepository.updateByKey(key, value, updatedBy);

    await createAuditLog({
      userId: updatedBy,
      action: AUDIT_ACTION.UPDATE,
      entity: 'settings',
      description: `Setting updated: ${key} = ${value}`,
    });
  }

  /**
   * Bulk update multiple settings.
   * @param {Array<{key: string, value: *}>} settings
   * @param {number} updatedBy
   * @returns {Promise<void>}
   */
  async bulkUpdateSettings(settings, updatedBy) {
    if (!Array.isArray(settings) || settings.length === 0) {
      throw AppError.badRequest('settings must be a non-empty array', 'INVALID_PAYLOAD');
    }

    await settingsRepository.bulkUpdate(settings, updatedBy);

    await createAuditLog({
      userId: updatedBy,
      action: AUDIT_ACTION.UPDATE,
      entity: 'settings',
      description: `Bulk settings updated: ${settings.map((s) => s.key).join(', ')}`,
    });
  }

  // ── Private Helpers ─────────────────────────────────────────

  /**
   * Convert a settings array to a flat { key: value } object.
   * @param {Array} settings
   * @returns {object}
   */
  #toKeyValueMap(settings) {
    return settings.reduce((acc, s) => {
      acc[s.setting_key] = s.setting_value;
      return acc;
    }, {});
  }
}

export default new SettingsService();

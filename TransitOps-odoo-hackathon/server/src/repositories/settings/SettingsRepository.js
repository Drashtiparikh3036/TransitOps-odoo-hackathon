/**
 * repositories/settings/SettingsRepository.js
 * All SQL queries for the settings table.
 * No business logic here.
 */

import { query } from '../../config/database.js';

export class SettingsRepository {
  /**
   * Get all public settings (no auth required).
   * @returns {Promise<Array>}
   */
  async findPublic() {
    return query(
      `SELECT setting_key, setting_value, data_type, group_name
       FROM settings
       WHERE is_public = 1
       ORDER BY group_name, setting_key`,
    );
  }

  /**
   * Get all settings.
   * @returns {Promise<Array>}
   */
  async findAll() {
    return query(
      `SELECT id, setting_key, setting_value, data_type, description,
              group_name, is_public, updated_at
       FROM settings
       ORDER BY group_name, setting_key`,
    );
  }

  /**
   * Get settings belonging to a specific group.
   * @param {string} groupName
   * @returns {Promise<Array>}
   */
  async findByGroup(groupName) {
    return query(
      `SELECT setting_key, setting_value, data_type, description
       FROM settings
       WHERE group_name = ?
       ORDER BY setting_key`,
      [groupName],
    );
  }

  /**
   * Get a single setting by key.
   * @param {string} key
   * @returns {Promise<object|null>}
   */
  async findByKey(key) {
    const [setting] = await query(
      `SELECT id, setting_key, setting_value, data_type, description, group_name, is_public
       FROM settings
       WHERE setting_key = ?
       LIMIT 1`,
      [key],
    );
    return setting || null;
  }

  /**
   * Update a single setting value.
   * @param {string} key
   * @param {string} value
   * @param {number} updatedBy
   * @returns {Promise<void>}
   */
  async updateByKey(key, value, updatedBy) {
    await query(
      `UPDATE settings
       SET setting_value = ?, updated_by = ?, updated_at = NOW()
       WHERE setting_key = ?`,
      [value, updatedBy, key],
    );
  }

  /**
   * Update multiple settings in bulk (sequential updates).
   * @param {Array<{key: string, value: string}>} settings
   * @param {number} updatedBy
   * @returns {Promise<void>}
   */
  async bulkUpdate(settings, updatedBy) {
    for (const { key, value } of settings) {
      await query(
        `UPDATE settings
         SET setting_value = ?, updated_by = ?, updated_at = NOW()
         WHERE setting_key = ?`,
        [value, updatedBy, key],
      );
    }
  }
}

export default new SettingsRepository();

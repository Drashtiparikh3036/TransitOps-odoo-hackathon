/**
 * routes/settings/settings.routes.js
 * Prefix: /api/v1/settings
 *
 * All SQL has been moved to SettingsService → SettingsRepository.
 * This file is now a thin route-handler only.
 */

import { Router } from 'express';
import { body, param } from 'express-validator';
import settingsService from '../../services/settings/SettingsService.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { sendSuccess } from '../../utils/response.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { MESSAGES } from '../../constants/messages.js';

const router = Router();

// ── Public Routes (no auth required) ──────────────────────────

/**
 * @route   GET /api/v1/settings/public
 * @desc    Get all public settings as a key-value map
 * @access  Public
 */
router.get('/public', async (_req, res, next) => {
  try {
    const data = await settingsService.getPublicSettings();
    return sendSuccess(res, { message: MESSAGES.SETTINGS.FETCHED, data });
  } catch (err) { return next(err); }
});

// ── Protected Routes ──────────────────────────────────────────
router.use(authenticate);

/**
 * @route   GET /api/v1/settings
 * @desc    Get all settings (id, key, value, type, group, description)
 * @access  Private — requires Settings.View
 */
router.get(
  '/',
  authorize(PERMISSIONS.SETTINGS_VIEW),
  async (_req, res, next) => {
    try {
      const data = await settingsService.getAllSettings();
      return sendSuccess(res, { message: MESSAGES.SETTINGS.FETCHED, data });
    } catch (err) { return next(err); }
  },
);

/**
 * @route   GET /api/v1/settings/group/:group
 * @desc    Get settings belonging to a named group
 * @access  Private — requires Settings.View
 */
router.get(
  '/group/:group',
  authorize(PERMISSIONS.SETTINGS_VIEW),
  [
    param('group').trim().notEmpty().withMessage('Group name is required'),
    validate,
  ],
  async (req, res, next) => {
    try {
      const data = await settingsService.getSettingsByGroup(req.params.group);
      return sendSuccess(res, { message: MESSAGES.SETTINGS.FETCHED, data });
    } catch (err) { return next(err); }
  },
);

/**
 * @route   PUT /api/v1/settings
 * @desc    Bulk update multiple settings
 * @access  Private — requires Settings.Update
 */
router.put(
  '/',
  authorize(PERMISSIONS.SETTINGS_UPDATE),
  [
    body('settings')
      .isArray({ min: 1 }).withMessage('settings must be a non-empty array'),
    body('settings.*.key')
      .trim().notEmpty().withMessage('Each setting must have a key'),
    body('settings.*.value')
      .exists().withMessage('Each setting must have a value'),
    validate,
  ],
  async (req, res, next) => {
    try {
      await settingsService.bulkUpdateSettings(req.body.settings, req.user.id);
      return sendSuccess(res, { message: MESSAGES.SETTINGS.UPDATED });
    } catch (err) { return next(err); }
  },
);

/**
 * @route   PUT /api/v1/settings/:key
 * @desc    Update a single setting by its key
 * @access  Private — requires Settings.Update
 */
router.put(
  '/:key',
  authorize(PERMISSIONS.SETTINGS_UPDATE),
  [
    param('key').trim().notEmpty().withMessage('Setting key is required'),
    body('value').exists().withMessage('Setting value is required'),
    validate,
  ],
  async (req, res, next) => {
    try {
      await settingsService.updateSetting(req.params.key, req.body.value, req.user.id);
      return sendSuccess(res, { message: MESSAGES.SETTINGS.UPDATED });
    } catch (err) { return next(err); }
  },
);

export default router;

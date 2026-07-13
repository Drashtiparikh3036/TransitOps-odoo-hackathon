/**
 * controllers/auth/AuthController.js
 * Thin controller — validates, calls AuthService, returns response.
 * No business logic.
 */

import authService from '../../services/auth/AuthService.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';
import { MESSAGES } from '../../constants/messages.js';

export class AuthController {
  /**
   * POST /api/v1/auth/login
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      const result = await authService.login({ email, password, ipAddress, userAgent });

      return sendSuccess(res, {
        message: MESSAGES.AUTH.LOGIN_SUCCESS,
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /api/v1/auth/logout
   */
  async logout(req, res, next) {
    try {
      const { refreshToken } = req.body;
      await authService.logout(refreshToken, req.user.id);

      return sendSuccess(res, { message: MESSAGES.AUTH.LOGOUT_SUCCESS });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /api/v1/auth/logout-all
   */
  async logoutAll(req, res, next) {
    try {
      await authService.logoutAll(req.user.id);
      return sendSuccess(res, { message: 'Logged out from all devices' });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /api/v1/auth/refresh-token
   */
  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      const result = await authService.refreshToken({ rawRefreshToken: refreshToken, ipAddress, userAgent });

      return sendSuccess(res, {
        message: MESSAGES.AUTH.REFRESH_SUCCESS,
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /api/v1/auth/change-password
   */
  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;

      await authService.changePassword({
        userId: req.user.id,
        currentPassword,
        newPassword,
      });

      return sendSuccess(res, { message: MESSAGES.AUTH.PASSWORD_CHANGED });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /api/v1/auth/forgot-password
   */
  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const ipAddress = req.ip;

      await authService.forgotPassword({ email, ipAddress });

      // Always return success (security: prevent user enumeration)
      return sendSuccess(res, { message: MESSAGES.AUTH.PASSWORD_RESET_SENT });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * POST /api/v1/auth/reset-password
   */
  async resetPassword(req, res, next) {
    try {
      const { token, newPassword } = req.body;

      await authService.resetPassword({ token, newPassword });

      return sendSuccess(res, { message: MESSAGES.AUTH.PASSWORD_RESET_SUCCESS });
    } catch (err) {
      return next(err);
    }
  }

  /**
   * GET /api/v1/auth/me
   */
  async getProfile(req, res, next) {
    try {
      const profile = await authService.getProfile(req.user.id);

      return sendSuccess(res, {
        message: MESSAGES.FETCHED,
        data: profile,
      });
    } catch (err) {
      return next(err);
    }
  }
}

export default new AuthController();

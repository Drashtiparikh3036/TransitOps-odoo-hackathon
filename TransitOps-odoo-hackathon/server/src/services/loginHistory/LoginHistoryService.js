/**
 * services/loginHistory/LoginHistoryService.js
 */

import loginHistoryRepository from '../../repositories/loginHistory/LoginHistoryRepository.js';

export class LoginHistoryService {
  async listHistory(filters) {
    return loginHistoryRepository.findAll(filters);
  }
}

export default new LoginHistoryService();

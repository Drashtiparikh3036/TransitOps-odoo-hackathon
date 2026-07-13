/**
 * controllers/assignment/AssignmentController.js
 */

import assignmentService from '../../services/assignment/AssignmentService.js';
import { sendSuccess, sendCreated, sendPaginated } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import { MESSAGES } from '../../constants/messages.js';

export class AssignmentController {
  async listAssignments(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { status, vehicleId, driverId } = req.query;
      const result = await assignmentService.listAssignments({ page, limit, status, vehicleId, driverId });
      return sendPaginated(res, result.assignments, { page, limit, total: result.total }, MESSAGES.ASSIGNMENT.LIST);
    } catch (err) { return next(err); }
  }

  async getAssignment(req, res, next) {
    try {
      const assignment = await assignmentService.getAssignmentById(req.params.id);
      return sendSuccess(res, { message: MESSAGES.ASSIGNMENT.FETCHED, data: assignment });
    } catch (err) { return next(err); }
  }

  async createAssignment(req, res, next) {
    try {
      const assignment = await assignmentService.createAssignment({
        vehicleId: req.body.vehicleId, driverId: req.body.driverId,
        startDate: req.body.startDate, endDate: req.body.endDate,
        startOdometer: req.body.startOdometer, notes: req.body.notes,
      }, req.user.id);
      return sendCreated(res, { message: MESSAGES.ASSIGNMENT.CREATED, data: assignment });
    } catch (err) { return next(err); }
  }

  async endAssignment(req, res, next) {
    try {
      const assignment = await assignmentService.endAssignment(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.ASSIGNMENT.ENDED, data: assignment });
    } catch (err) { return next(err); }
  }

  async updateAssignment(req, res, next) {
    try {
      const assignment = await assignmentService.updateAssignment(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.ASSIGNMENT.UPDATED, data: assignment });
    } catch (err) { return next(err); }
  }
}

export default new AssignmentController();

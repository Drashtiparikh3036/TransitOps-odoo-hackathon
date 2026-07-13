/**
 * routes/assignment/assignment.routes.js
 * Prefix: /api/v1/assignments
 */

import { Router } from 'express';
import assignmentController from '../../controllers/assignment/AssignmentController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  listAssignmentsValidation,
  createAssignmentValidation,
  updateAssignmentValidation,
  endAssignmentValidation,
} from '../../validators/assignment/AssignmentValidation.js';

const router = Router();
router.use(authenticate);

/**
 * @route   GET /api/v1/assignments
 * @access  Private — Assignment.List
 */
router.get(
  '/',
  authorize(PERMISSIONS.ASSIGNMENT_LIST),
  listAssignmentsValidation,
  validate,
  assignmentController.listAssignments.bind(assignmentController),
);

/**
 * @route   POST /api/v1/assignments
 * @access  Private — Assignment.Create
 */
router.post(
  '/',
  authorize(PERMISSIONS.ASSIGNMENT_CREATE),
  createAssignmentValidation,
  validate,
  assignmentController.createAssignment.bind(assignmentController),
);

/**
 * @route   GET /api/v1/assignments/:id
 * @access  Private — Assignment.Read
 */
router.get(
  '/:id',
  authorize(PERMISSIONS.ASSIGNMENT_READ),
  assignmentController.getAssignment.bind(assignmentController),
);

/**
 * @route   PUT /api/v1/assignments/:id
 * @access  Private — Assignment.Update
 */
router.put(
  '/:id',
  authorize(PERMISSIONS.ASSIGNMENT_UPDATE),
  updateAssignmentValidation,
  validate,
  assignmentController.updateAssignment.bind(assignmentController),
);

/**
 * @route   PATCH /api/v1/assignments/:id/end
 * @access  Private — Assignment.End
 */
router.patch(
  '/:id/end',
  authorize(PERMISSIONS.ASSIGNMENT_END),
  endAssignmentValidation,
  validate,
  assignmentController.endAssignment.bind(assignmentController),
);

export default router;

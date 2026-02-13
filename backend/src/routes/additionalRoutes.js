const express = require('express');
const FeedbackController = require('../controllers/PendingFeedbackController');

const router = express.Router();

/**
 * Additional routes that don't fit the standard REST pattern
 */

// Get pending feedback for employee
router.get('/:employeeId/pending-feedback', FeedbackController.getPendingFeedback);

module.exports = router;

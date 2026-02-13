const express = require('express');
const PerformanceReviewController = require('../controllers/PerformanceReviewController');
const FeedbackController = require('../controllers/FeedbackController');
const { ReviewAssignmentController } = require('../controllers/FeedbackController');

const router = express.Router();

/**
 * Performance Review routes
 */

// Get all reviews
router.get('/', PerformanceReviewController.getAll);

// Get review by ID
router.get('/:id', PerformanceReviewController.getById);

// Create review
router.post('/', PerformanceReviewController.create);

// Update review
router.put('/:id', PerformanceReviewController.update);

/**
 * Review Assignment routes
 */

// Assign reviewer to review
router.post('/:reviewId/assign', ReviewAssignmentController.assignReviewer);

/**
 * Feedback routes
 */

// Get feedback for review
router.get('/:reviewId/feedback', FeedbackController.getReviewFeedback);

// Submit feedback for review
router.post('/:reviewId/feedback', FeedbackController.submitFeedback);

module.exports = router;

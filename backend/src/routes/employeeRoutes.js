const express = require('express');
const EmployeeController = require('../controllers/EmployeeController');

const router = express.Router();

/**
 * Employee routes
 */

// Get all employees
router.get('/', EmployeeController.getAll);

// Get employee by ID
router.get('/:id', EmployeeController.getById);

// Create employee
router.post('/', EmployeeController.create);

// Update employee
router.put('/:id', EmployeeController.update);

// Delete employee
router.delete('/:id', EmployeeController.delete);

module.exports = router;

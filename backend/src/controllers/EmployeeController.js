const EmployeeService = require('../services/EmployeeService');
const { sendResponse, sendError } = require('../utils/responseHandler');

class EmployeeController {
  /**
   * Get all employees
   * GET /api/employees
   */
  static async getAll(req, res) {
    try {
      const result = await EmployeeService.getAllEmployees();
      
      if (result.success) {
        return sendResponse(res, 200, result.data, 'Employees retrieved successfully');
      }
      
      return sendError(res, 500, result.error);
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  /**
   * Get employee by ID
   * GET /api/employees/:id
   */
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const result = await EmployeeService.getEmployeeById(id);
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 200, result.data);
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  /**
   * Create employee
   * POST /api/employees
   */
  static async create(req, res) {
    try {
      const { name, email, department } = req.body;
      const result = await EmployeeService.createEmployee(name, email, department);
      
      if (!result.success) {
        return sendError(res, 400, result.error);
      }
      
      return sendResponse(res, 201, result.data, 'Employee created successfully');
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  /**
   * Update employee
   * PUT /api/employees/:id
   */
  static async update(req, res) {
    try {
      const { id } = req.params;
      const { name, email, department } = req.body;
      const result = await EmployeeService.updateEmployee(id, name, email, department);
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 200, result.data, 'Employee updated successfully');
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  /**
   * Delete employee
   * DELETE /api/employees/:id
   */
  static async delete(req, res) {
    try {
      const { id } = req.params;
      const result = await EmployeeService.deleteEmployee(id);
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 200, result.data, 'Employee deleted successfully');
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = EmployeeController;

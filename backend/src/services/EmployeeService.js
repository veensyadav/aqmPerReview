const EmployeeModel = require('../models/EmployeeModel');

class EmployeeService {
  /**
   * Get all employees
   */
  static async getAllEmployees() {
    try {
      const employees = await EmployeeModel.getAll();
      return {
        success: true,
        data: employees
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get employee by ID
   */
  static async getEmployeeById(id) {
    try {
      if (!id) {
        return { success: false, error: 'Employee ID is required' };
      }
      
      const employee = await EmployeeModel.getById(id);
      
      if (!employee) {
        return { success: false, error: 'Employee not found', code: 'NOT_FOUND' };
      }
      
      return { success: true, data: employee };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Create employee
   */
  static async createEmployee(name, email, department) {
    try {
      // Validation
      if (!name || !email || !department) {
        return { 
          success: false, 
          error: 'Name, email, and department are required' 
        };
      }
      
      if (!this.isValidEmail(email)) {
        return { success: false, error: 'Invalid email format' };
      }
      
      const employee = await EmployeeModel.create(name, email, department);
      return { success: true, data: employee };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return { success: false, error: 'Email already exists' };
      }
      return { success: false, error: error.message };
    }
  }

  /**
   * Update employee
   */
  static async updateEmployee(id, name, email, department) {
    try {
      if (!id) {
        return { success: false, error: 'Employee ID is required' };
      }
      
      // Check if employee exists
      const existing = await EmployeeModel.getById(id);
      if (!existing) {
        return { success: false, error: 'Employee not found', code: 'NOT_FOUND' };
      }
      
      // Validation
      if (email && !this.isValidEmail(email)) {
        return { success: false, error: 'Invalid email format' };
      }
      
      const employee = await EmployeeModel.update(
        id,
        name || existing.name,
        email || existing.email,
        department || existing.department
      );
      
      return { success: true, data: employee };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return { success: false, error: 'Email already exists' };
      }
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete employee
   */
  static async deleteEmployee(id) {
    try {
      if (!id) {
        return { success: false, error: 'Employee ID is required' };
      }
      
      const employee = await EmployeeModel.delete(id);
      
      if (!employee) {
        return { success: false, error: 'Employee not found', code: 'NOT_FOUND' };
      }
      
      return { success: true, data: employee };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Validate email format
   */
  static isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }
}

module.exports = EmployeeService;

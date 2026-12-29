const employeeRepository = require("../../repositories/employee/employeeRepository");

// ======================================================
// GENERATE EMPLOYEE CODE
// ======================================================
const generateEmployeeCode = async () => {
    return await employeeRepository.generateEmployeeCode();
};

// ======================================================
// GET ALL DROPDOWNS
// ======================================================
const getEmployeeDropdowns = async () => {
    return await employeeRepository.getEmployeeDropdowns();
};

// ======================================================
// CREATE EMPLOYEE
// ======================================================
const createEmployee = async (employeeData, files) => {
    return await employeeRepository.createEmployee(employeeData, files);
};
// ======================================================
// GET ALL EMPLOYEES
// ======================================================
const getEmployees = async () => {
    return await employeeRepository.getEmployees();
};

// ======================================================
// GET EMPLOYEE BY ID
// ======================================================
const getEmployeeById = async (id) => {
    return await employeeRepository.getEmployeeById(id);
};

// ======================================================
// DELETE EMPLOYEE
// ======================================================
const deleteEmployee = async (id, currentUserId) => {
    return await employeeRepository.deleteEmployee(id, currentUserId);
};
// ======================================================
// UPDATE EMPLOYEE
// ======================================================
const updateEmployee = async (id, employeeData, files) => {
    return await employeeRepository.updateEmployee(id, employeeData, files);
};
// ======================================================
// GET INACTIVE EMPLOYEES
// ======================================================
const getInactiveEmployees = async () => {
    return await employeeRepository.getInactiveEmployees();
};

// ======================================================
// REJOIN EMPLOYEE
// ======================================================
const rejoinEmployee = async (id, fkUserId) => {
    return await employeeRepository.rejoinEmployee(id, fkUserId);
};
// ======================================================
// EXPORT
// ======================================================
module.exports = {
    generateEmployeeCode,
    getEmployeeDropdowns,
    createEmployee,
    getEmployees,        // <-- Newly added
    getEmployeeById,     // <-- Newly added
    deleteEmployee,
    updateEmployee,
    getInactiveEmployees, // <-- Add this
    rejoinEmployee        // <-- Add this  
};
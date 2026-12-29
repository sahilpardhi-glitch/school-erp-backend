const departmentRepository = require(
    "../../repositories/employee/departmentRepository"
);

// ======================================================
// GET ALL DEPARTMENTS
// ======================================================
const getDepartments = async () => {
    return await departmentRepository.getDepartments();
};

// ======================================================
// GET DEPARTMENT BY ID
// ======================================================
const getDepartmentById = async (id) => {
    return await departmentRepository.getDepartmentById(id);
};

// ======================================================
// CREATE DEPARTMENT
// ======================================================
const createDepartment = async (departmentData) => {
    return await departmentRepository.createDepartment(departmentData);
};

// ======================================================
// UPDATE DEPARTMENT
// ======================================================
const updateDepartment = async (id, departmentData) => {
    return await departmentRepository.updateDepartment(id, departmentData);
};

// ======================================================
// DELETE DEPARTMENT
// ======================================================
const deleteDepartment = async (id, fkUserId) => {
    return await departmentRepository.deleteDepartment(id, fkUserId);
};

// ======================================================
// DEPARTMENT DROPDOWN
// ======================================================
const getDepartmentDropdown = async () => {
    return await departmentRepository.getDepartmentDropdown();
};

// ======================================================
// EXPORT
// ======================================================
module.exports = {
    getDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getDepartmentDropdown
};
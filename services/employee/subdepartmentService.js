const subdepartmentRepository = require(
    "../../repositories/employee/subdepartmentRepository"
);

// ======================================================
// 1. GET ALL SUBDEPARTMENTS
// ======================================================
const getSubdepartments = async () => {
    return await subdepartmentRepository.getSubdepartments();
};

// ======================================================
// 2. GET SUBDEPARTMENT BY ID
// ======================================================
const getSubdepartmentById = async (subdepartmentId) => {
    return await subdepartmentRepository.getSubdepartmentById(subdepartmentId);
};

// ======================================================
// 3. CREATE SUBDEPARTMENT
// ======================================================
const createSubdepartment = async (subdepartmentData) => {
    if (!subdepartmentData.subdepartmentName || !subdepartmentData.subdepartmentName.trim()) {
        throw new Error("Subdepartment Name is required.");
    }

    if (!subdepartmentData.departmentId) {
        throw new Error("Department is required.");
    }

    const exists = await subdepartmentRepository.checkDuplicateSubdepartment(
        subdepartmentData.subdepartmentName,
        subdepartmentData.departmentId
    );

    if (exists) {
        throw new Error("This record already exists.");
    }

    return await subdepartmentRepository.createSubdepartment(subdepartmentData);
};

// ======================================================
// 4. UPDATE SUBDEPARTMENT
// ======================================================
const updateSubdepartment = async (subdepartmentId, subdepartmentData) => {
    if (!subdepartmentId) {
        throw new Error("Subdepartment ID is required.");
    }

    if (!subdepartmentData.subdepartmentName || !subdepartmentData.subdepartmentName.trim()) {
        throw new Error("Subdepartment Name is required.");
    }

    if (!subdepartmentData.departmentId) {
        throw new Error("Department is required.");
    }

    const exists = await subdepartmentRepository.checkDuplicateSubdepartment(
        subdepartmentData.subdepartmentName,
        subdepartmentData.departmentId,
        subdepartmentId
    );

    if (exists) {
        throw new Error("This record already exists.");
    }

    const result = await subdepartmentRepository.updateSubdepartment(
        subdepartmentId,
        subdepartmentData
    );

    if (!result) {
        throw new Error("Subdepartment not found.");
    }

    return result;
};

// ======================================================
// 5. DELETE SUBDEPARTMENT
// ======================================================
const deleteSubdepartment = async (subdepartmentId, fkUserId) => {
    const result = await subdepartmentRepository.deleteSubdepartment(
        subdepartmentId,
        fkUserId
    );

    if (!result) {
        throw new Error("Subdepartment not found.");
    }

    return result;
};

// ======================================================
// 6. SUBDEPARTMENTS BY DEPARTMENT
// ======================================================
const getSubdepartmentsByDepartment = async (departmentId) => {
    if (!departmentId) {
        throw new Error("Department ID is required.");
    }

    return await subdepartmentRepository.getSubdepartmentsByDepartment(departmentId);
};

// ======================================================
// EXPORT
// ======================================================
module.exports = {
    getSubdepartments,
    getSubdepartmentById,
    createSubdepartment,
    updateSubdepartment,
    deleteSubdepartment,
    getSubdepartmentsByDepartment
};
const designationRepository = require(
    "../../repositories/employee/designationRepository"
);

// ======================================================
// GET ALL DESIGNATIONS
// ======================================================
const getDesignations = async () => {
    return await designationRepository.getDesignations();
};

// ======================================================
// GET DESIGNATION BY ID
// ======================================================
const getDesignationById = async (id) => {
    return await designationRepository.getDesignationById(id);
};

// ======================================================
// CREATE DESIGNATION
// ======================================================
const createDesignation = async (designationData) => {
    return await designationRepository.createDesignation(designationData);
};

// ======================================================
// UPDATE DESIGNATION
// ======================================================
const updateDesignation = async (id, designationData) => {
    return await designationRepository.updateDesignation(id, designationData);
};

// ======================================================
// DELETE DESIGNATION
// ======================================================
const deleteDesignation = async (id, fkUserId) => {
    return await designationRepository.deleteDesignation(id, fkUserId);
};

// ======================================================
// DESIGNATION DROPDOWN
// ======================================================
const getDesignationDropdown = async () => {
    return await designationRepository.getDesignationDropdown();
};

// ======================================================
// EXPORT
// ======================================================
module.exports = {
    getDesignations,
    getDesignationById,
    createDesignation,
    updateDesignation,
    deleteDesignation,
    getDesignationDropdown
};
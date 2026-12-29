const classRepository = require(
    "../../../repositories/Settings/academicMasters/classRepository"
);

// ======================================================
// GET ALL CLASSES
// ======================================================
const getClasses = async () => {
    return await classRepository.getClasses();
};

// ======================================================
// GET CLASS BY ID
// ======================================================
const getClassById = async (id) => {
    const data = await classRepository.getClassById(id);
    if (!data) {
        throw new Error("Class not found");
    }
    return data;
};

// ======================================================
// CREATE CLASS
// ======================================================
const createClass = async (classData) => {
    return await classRepository.createClass(classData);
};

// ======================================================
// UPDATE CLASS
// ======================================================
const updateClass = async (id, classData) => {
    const data = await classRepository.updateClass(id, classData);
    if (!data) {
        throw new Error("Class not found to update");
    }
    return data;
};

// ======================================================
// DELETE CLASS
// ======================================================
const deleteClass = async (id, fkUserId) => {
    const data = await classRepository.deleteClass(id, fkUserId);
    if (!data) {
        throw new Error("Class not found to delete");
    }
    return data;
};

// ======================================================
// DROPDOWN
// ======================================================
const getClassDropdown = async () => {
    return await classRepository.getClassDropdown();
};

module.exports = {
    getClasses,
    getClassById,
    createClass,
    updateClass,
    deleteClass,
    getClassDropdown
};
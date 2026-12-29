const subjectRepository = require("../../../repositories/Settings/academicMasters/subjectRepository");

const getSubjects = async () => await subjectRepository.getSubjects();

const getSubjectById = async (id) => {
    const data = await subjectRepository.getSubjectById(id);
    if (!data) throw new Error("Subject not found");
    return data;
};

const createSubject = async (subjectData) => await subjectRepository.createSubject(subjectData);

const updateSubject = async (id, subjectData) => {
    const data = await subjectRepository.updateSubject(id, subjectData);
    if (!data) throw new Error("Subject not found to update");
    return data;
};

const deleteSubject = async (id, fkUserId) => {
    const data = await subjectRepository.deleteSubject(id, fkUserId);
    if (!data) throw new Error("Subject not found to delete");
    return data;
};

const getSubjectDropdown = async () => await subjectRepository.getSubjectDropdown();

module.exports = {
    getSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    deleteSubject,
    getSubjectDropdown
};
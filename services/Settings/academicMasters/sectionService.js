const sectionRepository = require("../../../repositories/Settings/academicMasters/sectionRepository");

const getSections = async () => await sectionRepository.getSections();

const getSectionById = async (id) => {
    const data = await sectionRepository.getSectionById(id);
    if (!data) throw new Error("Section not found");
    return data;
};

const createSection = async (sectionData) => await sectionRepository.createSection(sectionData);

const updateSection = async (id, sectionData) => {
    const data = await sectionRepository.updateSection(id, sectionData);
    if (!data) throw new Error("Section not found to update");
    return data;
};

const deleteSection = async (id, fkUserId) => {
    const data = await sectionRepository.deleteSection(id, fkUserId);
    if (!data) throw new Error("Section not found to delete");
    return data;
};

const getSectionDropdown = async () => await sectionRepository.getSectionDropdown();

module.exports = {
    getSections,
    getSectionById,
    createSection,
    updateSection,
    deleteSection,
    getSectionDropdown
};
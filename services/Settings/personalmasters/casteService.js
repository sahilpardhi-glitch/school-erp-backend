const casteRepository = require("../../../repositories/settings/personalmasters/casteRepository");

const getCastes = async () => await casteRepository.getCastes();

const getCasteById = async (id) => {
    const data = await casteRepository.getCasteById(id);
    if (!data) throw new Error("Caste not found");
    return data;
};

const createCaste = async (casteData) => await casteRepository.createCaste(casteData);

const updateCaste = async (id, casteData) => {
    const data = await casteRepository.updateCaste(id, casteData);
    if (!data) throw new Error("Caste not found to update");
    return data;
};

const deleteCaste = async (id, fkUserId) => {
    const data = await casteRepository.deleteCaste(id, fkUserId);
    if (!data) throw new Error("Caste not found to delete");
    return data;
};

const getCasteDropdown = async () => await casteRepository.getCasteDropdown();

module.exports = {
    getCastes,
    getCasteById,
    createCaste,
    updateCaste,
    deleteCaste,
    getCasteDropdown
};
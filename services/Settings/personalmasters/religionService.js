const religionRepository = require("../../../repositories/settings/personalmasters/religionRepository");

const getReligions = async () => await religionRepository.getReligions();

const getReligionById = async (id) => {
    const data = await religionRepository.getReligionById(id);
    if (!data) throw new Error("Religion not found");
    return data;
};

const createReligion = async (religionData) => await religionRepository.createReligion(religionData);

const updateReligion = async (id, religionData) => {
    const data = await religionRepository.updateReligion(id, religionData);
    if (!data) throw new Error("Religion not found to update");
    return data;
};

const deleteReligion = async (id, fkUserId) => {
    const data = await religionRepository.deleteReligion(id, fkUserId);
    if (!data) throw new Error("Religion not found to delete");
    return data;
};

const getReligionDropdown = async () => await religionRepository.getReligionDropdown();

module.exports = {
    getReligions,
    getReligionById,
    createReligion,
    updateReligion,
    deleteReligion,
    getReligionDropdown
};
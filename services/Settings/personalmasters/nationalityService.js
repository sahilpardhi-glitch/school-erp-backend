const nationalityRepository = require("../../../repositories/settings/personalmasters/nationalityRepository");

const getNationalities = async () => await nationalityRepository.getNationalities();

const getNationalityById = async (id) => {
    const data = await nationalityRepository.getNationalityById(id);
    if (!data) throw new Error("Nationality not found");
    return data;
};

const createNationality = async (nationalityData) => await nationalityRepository.createNationality(nationalityData);

const updateNationality = async (id, nationalityData) => {
    const data = await nationalityRepository.updateNationality(id, nationalityData);
    if (!data) throw new Error("Nationality not found to update");
    return data;
};

const deleteNationality = async (id, fkUserId) => {
    const data = await nationalityRepository.deleteNationality(id, fkUserId);
    if (!data) throw new Error("Nationality not found to delete");
    return data;
};

const getNationalityDropdown = async () => await nationalityRepository.getNationalityDropdown();

module.exports = {
    getNationalities,
    getNationalityById,
    createNationality,
    updateNationality,
    deleteNationality,
    getNationalityDropdown
};
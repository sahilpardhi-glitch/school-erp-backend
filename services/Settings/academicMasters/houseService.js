const houseRepository = require("../../../repositories/settings/academicmasters/houseRepository");

const getHouses = async () => await houseRepository.getHouses();

const getHouseById = async (id) => {
    const data = await houseRepository.getHouseById(id);
    if (!data) throw new Error("House not found");
    return data;
};

const createHouse = async (houseData) => await houseRepository.createHouse(houseData);

const updateHouse = async (id, houseData) => {
    const data = await houseRepository.updateHouse(id, houseData);
    if (!data) throw new Error("House not found to update");
    return data;
};

const deleteHouse = async (id, fkUserId) => {
    const data = await houseRepository.deleteHouse(id, fkUserId);
    if (!data) throw new Error("House not found to delete");
    return data;
};

const getHouseDropdown = async () => await houseRepository.getHouseDropdown();

module.exports = {
    getHouses,
    getHouseById,
    createHouse,
    updateHouse,
    deleteHouse,
    getHouseDropdown
};
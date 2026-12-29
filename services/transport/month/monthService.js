const monthRepository = require("../../../repositories/transport/month/monthRepository"); // Adjust path

const getMonths = async () => await monthRepository.getMonths();

const getMonthById = async (id) => {
    const data = await monthRepository.getMonthById(id);
    if (!data) throw new Error("Month not found");
    return data;
};

const createMonth = async (monthData) => await monthRepository.createMonth(monthData);

const updateMonth = async (id, monthData) => {
    const data = await monthRepository.updateMonth(id, monthData);
    if (!data) throw new Error("Month not found to update");
    return data;
};

const deleteMonth = async (id, fkUserId) => {
    const data = await monthRepository.deleteMonth(id, fkUserId);
    if (!data) throw new Error("Month not found to delete");
    return data;
};

const getMonthDropdown = async () => await monthRepository.getMonthDropdown();

module.exports = {
    getMonths,
    getMonthById,
    createMonth,
    updateMonth,
    deleteMonth,
    getMonthDropdown
};
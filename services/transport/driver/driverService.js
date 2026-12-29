const driverRepository = require("../../../repositories/transport/driver/driverRepository"); // Adjust path

const getDrivers = async () => {
    return await driverRepository.getDrivers();
};

const getDriverById = async (id) => {
    const data = await driverRepository.getDriverById(id);
    if (!data) throw new Error("Driver not found");
    return data;
};

const createDriver = async (driverData) => {
    return await driverRepository.createDriver(driverData);
};

const updateDriver = async (id, driverData) => {
    const data = await driverRepository.updateDriver(id, driverData);
    if (!data) throw new Error("Driver not found to update");
    return data;
};

const deleteDriver = async (id, fkUserId) => {
    const data = await driverRepository.deleteDriver(id, fkUserId);
    if (!data) throw new Error("Driver not found to delete");
    return data;
};

module.exports = {
    getDrivers,
    getDriverById,
    createDriver,
    updateDriver,
    deleteDriver
};
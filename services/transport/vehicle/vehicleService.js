const vehicleRepository = require("../../../repositories/transport/vehicle/vehicleRepository"); // Adjust path if needed

const getVehicleDropdowns = async () => {
    return await vehicleRepository.getVehicleDropdowns();
};

const createVehicle = async (vehicleData) => {
    return await vehicleRepository.createVehicle(vehicleData);
};

const getVehicles = async () => {
    return await vehicleRepository.getVehicles();
};

const getVehicleById = async (id) => {
    const data = await vehicleRepository.getVehicleById(id);
    if (!data) throw new Error("Vehicle not found");
    return data;
};

const updateVehicle = async (id, vehicleData) => {
    const data = await vehicleRepository.updateVehicle(id, vehicleData);
    if (!data) throw new Error("Vehicle not found to update");
    return data;
};

const deleteVehicle = async (id, currentUserId) => {
    const data = await vehicleRepository.deleteVehicle(id, currentUserId);
    if (!data) throw new Error("Vehicle not found to delete");
    return data;
};

module.exports = {
    getVehicleDropdowns,
    createVehicle,
    getVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle
};
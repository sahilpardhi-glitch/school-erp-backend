const vehicletimingRepository = require("../../../repositories/transport/vehicletiming/vehicletimingRepository"); // Adjust path

const getVehicleTimings = async () => {
    return await vehicletimingRepository.getVehicleTimings();
};

const getVehicleTimingById = async (id) => {
    const data = await vehicletimingRepository.getVehicleTimingById(id);
    if (!data) throw new Error("Vehicle timing not found");
    return data;
};

const createVehicleTiming = async (timingData) => {
    return await vehicletimingRepository.createVehicleTiming(timingData);
};

const updateVehicleTiming = async (id, timingData) => {
    const data = await vehicletimingRepository.updateVehicleTiming(id, timingData);
    if (!data) throw new Error("Vehicle timing not found to update");
    return data;
};

const deleteVehicleTiming = async (id, fkUserId) => {
    const data = await vehicletimingRepository.deleteVehicleTiming(id, fkUserId);
    if (!data) throw new Error("Vehicle timing not found to delete");
    return data;
};

module.exports = {
    getVehicleTimings,
    getVehicleTimingById,
    createVehicleTiming,
    updateVehicleTiming,
    deleteVehicleTiming
};
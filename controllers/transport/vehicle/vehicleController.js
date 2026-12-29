const vehicleService = require("../../../services/transport/vehicle/vehicleService"); // Adjust path if needed

const getVehicleDropdowns = async (req, res) => {
    try {
        const data = await vehicleService.getVehicleDropdowns();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Vehicle Dropdowns Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createVehicle = async (req, res) => {
    try {
        const data = await vehicleService.createVehicle(req.body);
        res.status(201).json({
            success: true,
            message: "Vehicle registered successfully!",
            data: data
        });
    } catch (error) {
        console.error("Create Vehicle Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const getVehicles = async (req, res) => {
    try {
        const data = await vehicleService.getVehicles();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Vehicles Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getVehicleById = async (req, res) => {
    try {
        const data = await vehicleService.getVehicleById(req.params.id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Vehicle By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateVehicle = async (req, res) => {
    try {
        const data = await vehicleService.updateVehicle(req.params.id, req.body);
        res.status(200).json({
            success: true,
            message: "Vehicle updated successfully!",
            data: data
        });
    } catch (error) {
        console.error("Update Vehicle Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteVehicle = async (req, res) => {
    try {
        const fkUserId = req.body?.fkUserId;
        if (!fkUserId) {
            return res.status(400).json({ success: false, message: "User ID is required to delete." });
        }
        const data = await vehicleService.deleteVehicle(req.params.id, fkUserId);
        res.json({ success: true, message: "Vehicle deleted successfully!", data: data });
    } catch (error) {
        console.error("Delete Vehicle Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = {
    getVehicleDropdowns,
    createVehicle,
    getVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle
};
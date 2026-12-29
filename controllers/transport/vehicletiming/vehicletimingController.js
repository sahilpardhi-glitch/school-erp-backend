const vehicletimingService = require("../../../services/transport/vehicletiming/vehicletimingService"); // Adjust path

const getVehicleTimings = async (req, res) => {
    try {
        const data = await vehicletimingService.getVehicleTimings();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Vehicle Timings Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getVehicleTimingById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await vehicletimingService.getVehicleTimingById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Vehicle Timing By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createVehicleTiming = async (req, res) => {
    try {
        const data = await vehicletimingService.createVehicleTiming(req.body);
        res.status(201).json({ success: true, message: "Vehicle timing created successfully!", data: data });
    } catch (error) {
        console.error("Create Vehicle Timing Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateVehicleTiming = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await vehicletimingService.updateVehicleTiming(id, req.body);
        res.json({ success: true, message: "Vehicle timing updated successfully!", data: data });
    } catch (error) {
        console.error("Update Vehicle Timing Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteVehicleTiming = async (req, res) => {
    try {
        const { id } = req.params;
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required to delete."
            });
        }

        const data = await vehicletimingService.deleteVehicleTiming(id, fkUserId);

        res.json({
            success: true,
            message: "Vehicle timing deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Vehicle Timing Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getVehicleTimings,
    getVehicleTimingById,
    createVehicleTiming,
    updateVehicleTiming,
    deleteVehicleTiming
};
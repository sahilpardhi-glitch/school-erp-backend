const driverService = require("../../../services/transport/driver/driverService"); // Adjust path

const getDrivers = async (req, res) => {
    try {
        const data = await driverService.getDrivers();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Drivers Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getDriverById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await driverService.getDriverById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Driver By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createDriver = async (req, res) => {
    try {
        const data = await driverService.createDriver(req.body);
        res.status(201).json({ success: true, message: "Driver created successfully!", data: data });
    } catch (error) {
        console.error("Create Driver Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateDriver = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await driverService.updateDriver(id, req.body);
        res.json({ success: true, message: "Driver updated successfully!", data: data });
    } catch (error) {
        console.error("Update Driver Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteDriver = async (req, res) => {
    try {
        const { id } = req.params;
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required to delete."
            });
        }

        const data = await driverService.deleteDriver(id, fkUserId);

        res.json({
            success: true,
            message: "Driver deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Driver Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getDrivers,
    getDriverById,
    createDriver,
    updateDriver,
    deleteDriver
};
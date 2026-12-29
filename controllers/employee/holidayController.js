const holidayService = require("../../services/employee/holidayService");

const getHolidays = async (req, res) => {
    try {
        const data = await holidayService.fetchHolidays();
        return res.status(200).json({ success: true, data });
    } catch (err) {
        console.error("Get Holidays Error:", err);
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || "Failed to fetch holidays."
        });
    }
};

const getHolidayById = async (req, res) => {
    try {
        const data = await holidayService.fetchHolidayById(req.params.id);
        return res.status(200).json({ success: true, data });
    } catch (err) {
        console.error("Get Holiday By ID Error:", err);
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || "Failed to fetch holiday."
        });
    }
};

const createHoliday = async (req, res) => {
    try {
        const data = await holidayService.addHoliday(req.body);
        return res.status(201).json({
            success: true,
            message: "Holiday added successfully.",
            data
        });
    } catch (err) {
        console.error("Create Holiday Error:", err);
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || "Failed to add holiday."
        });
    }
};

const updateHoliday = async (req, res) => {
    try {
        const data = await holidayService.editHoliday(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: "Holiday updated successfully.",
            data
        });
    } catch (err) {
        console.error("Update Holiday Error:", err);
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || "Failed to update holiday."
        });
    }
};

const deleteHoliday = async (req, res) => {
    try {
        const fkUserId = req.body?.fkUserId || null;
        await holidayService.removeHoliday(req.params.id, fkUserId);
        return res.status(200).json({
            success: true,
            message: "Holiday deleted successfully."
        });
    } catch (err) {
        console.error("Delete Holiday Error:", err);
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || "Failed to delete holiday."
        });
    }
};

module.exports = {
    getHolidays,
    getHolidayById,
    createHoliday,
    updateHoliday,
    deleteHoliday
};
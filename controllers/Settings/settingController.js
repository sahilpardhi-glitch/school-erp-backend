const settingService = require("../../services/Settings/settingService");

const getSettings = async (req, res) => {
    try {
        const data = await settingService.getSettings();
        res.status(200).json({ success: true, data: data });
    } catch (error) {
        console.error("Error fetching settings:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getSettingById = async (req, res) => {
    try {
        const data = await settingService.getSettingById(req.params.id);
        if (!data) return res.status(404).json({ success: false, message: "Setting not found" });
        res.status(200).json({ success: true, data: data });
    } catch (error) {
        console.error("Error fetching setting by ID:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createSetting = async (req, res) => {
    try {
        const data = await settingService.createSetting(req.body, req.files);
        res.status(201).json({ success: true, message: "Settings saved successfully", data: data });
    } catch (error) {
        console.error("Error creating settings:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateSetting = async (req, res) => {
    try {
        const data = await settingService.updateSetting(req.params.id, req.body, req.files);
        res.status(200).json({ success: true, message: "Settings updated successfully", data: data });
    } catch (error) {
        console.error("Error updating settings:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteSetting = async (req, res) => {
    try {
        const { fkUserId } = req.body;
        if (!fkUserId) return res.status(400).json({ success: false, message: "User ID is required" });

        await settingService.deleteSetting(req.params.id, fkUserId);
        res.status(200).json({ success: true, message: "Settings deleted successfully" });
    } catch (error) {
        console.error("Error deleting settings:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getSettings, getSettingById, createSetting, updateSetting, deleteSetting };
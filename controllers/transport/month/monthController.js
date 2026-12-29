const monthService = require("../../../services/transport/month/monthService"); // Adjust path

const getMonths = async (req, res) => {
    try {
        const data = await monthService.getMonths();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Months Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getMonthById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await monthService.getMonthById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Month By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createMonth = async (req, res) => {
    try {
        const data = await monthService.createMonth(req.body);
        res.status(201).json({ success: true, message: "Month inserted successfully!", data: data });
    } catch (error) {
        console.error("Create Month Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateMonth = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await monthService.updateMonth(id, req.body);
        res.json({ success: true, message: "Month updated successfully!", data: data });
    } catch (error) {
        console.error("Update Month Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteMonth = async (req, res) => {
    try {
        const { id } = req.params;
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required to delete."
            });
        }

        const data = await monthService.deleteMonth(id, fkUserId);

        res.json({
            success: true,
            message: "Month deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Month Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getMonthDropdown = async (req, res) => {
    try {
        const data = await monthService.getMonthDropdown();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Month Dropdown Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getMonths,
    getMonthById,
    createMonth,
    updateMonth,
    deleteMonth,
    getMonthDropdown
};
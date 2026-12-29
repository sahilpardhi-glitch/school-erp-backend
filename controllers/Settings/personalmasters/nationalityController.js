const nationalityService = require("../../../services/Settings/personalmasters/nationalityService");

const getNationalities = async (req, res) => {
    try {
        const data = await nationalityService.getNationalities();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Nationalities Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getNationalityById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await nationalityService.getNationalityById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Nationality By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createNationality = async (req, res) => {
    try {
        const data = await nationalityService.createNationality(req.body);
        res.status(201).json({ success: true, message: "Nationality inserted successfully!", data: data });
    } catch (error) {
        console.error("Create Nationality Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateNationality = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await nationalityService.updateNationality(id, req.body);
        res.json({ success: true, message: "Nationality updated successfully!", data: data });
    } catch (error) {
        console.error("Update Nationality Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};
// ======================================================
// DELETE COURSE (courseController.js)
// ======================================================
const deleteNationality = async (req, res) => {
    try {
        const { id } = req.params;

        // Extract fkUserId strictly (Removed || 1)
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required to delete."
            });
        }

        const data = await nationalityService.deleteNationality(id, fkUserId);

        res.json({
            success: true,
            message: "Course deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Course Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
const getNationalityDropdown = async (req, res) => {
    try {
        const data = await nationalityService.getNationalityDropdown();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Nationality Dropdown Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getNationalities,
    getNationalityById,
    createNationality,
    updateNationality,
    deleteNationality,
    getNationalityDropdown
};
const sectionService = require("../../../services/Settings/academicMasters/sectionService");

const getSections = async (req, res) => {
    try {
        const data = await sectionService.getSections();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Sections Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getSectionById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await sectionService.getSectionById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Section By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createSection = async (req, res) => {
    try {
        const data = await sectionService.createSection(req.body);
        res.status(201).json({ success: true, message: "Section inserted successfully!", data: data });
    } catch (error) {
        console.error("Create Section Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateSection = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await sectionService.updateSection(id, req.body);
        res.json({ success: true, message: "Section updated successfully!", data: data });
    } catch (error) {
        console.error("Update Section Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteSection = async (req, res) => {
    try {
        const { id } = req.params;
        const fkUserId = (req.body && req.body.fkUserId) ? req.body.fkUserId : 1;
        const data = await sectionService.deleteSection(id, fkUserId);
        res.json({ success: true, message: "Section deleted successfully!", data: data });
    } catch (error) {
        console.error("Delete Section Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const getSectionDropdown = async (req, res) => {
    try {
        const data = await sectionService.getSectionDropdown();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Section Dropdown Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getSections,
    getSectionById,
    createSection,
    updateSection,
    deleteSection,
    getSectionDropdown
};
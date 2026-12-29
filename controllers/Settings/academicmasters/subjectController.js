const subjectService = require("../../../services/Settings/academicMasters/subjectService");

const getSubjects = async (req, res) => {
    try {
        const data = await subjectService.getSubjects();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Subjects Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getSubjectById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await subjectService.getSubjectById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Subject By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createSubject = async (req, res) => {
    try {
        const data = await subjectService.createSubject(req.body);
        res.status(201).json({ success: true, message: "Subject inserted successfully!", data: data });
    } catch (error) {
        console.error("Create Subject Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateSubject = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await subjectService.updateSubject(id, req.body);
        res.json({ success: true, message: "Subject updated successfully!", data: data });
    } catch (error) {
        console.error("Update Subject Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteSubject = async (req, res) => {
    try {
        const { id } = req.params;
        const fkUserId = (req.body && req.body.fkUserId) ? req.body.fkUserId : 1;
        const data = await subjectService.deleteSubject(id, fkUserId);
        res.json({ success: true, message: "Subject deleted successfully!", data: data });
    } catch (error) {
        console.error("Delete Subject Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const getSubjectDropdown = async (req, res) => {
    try {
        const data = await subjectService.getSubjectDropdown();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Subject Dropdown Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    deleteSubject,
    getSubjectDropdown
};
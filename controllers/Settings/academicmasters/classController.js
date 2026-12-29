const classService = require(
    "../../../services/Settings/academicMasters/classService"
);

// ======================================================
// GET ALL CLASSES
// ======================================================
const getClasses = async (req, res) => {
    try {
        const data = await classService.getClasses();
        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Classes Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// GET CLASS BY ID
// ======================================================
const getClassById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await classService.getClassById(id);
        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Class By ID Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// CREATE CLASS
// ======================================================
const createClass = async (req, res) => {
    try {
        // Ensure req.body is passed exactly as received
        const data = await classService.createClass(req.body);

        res.status(201).json({
            success: true,
            message: "Class inserted successfully!",
            data: data
        });
    } catch (error) {
        console.error("Create Class Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// UPDATE CLASS
// ======================================================
const updateClass = async (req, res) => {
    try {
        const { id } = req.params;

        // Pass BOTH the ID and the body
        const data = await classService.updateClass(id, req.body);

        res.json({
            success: true,
            message: "Class updated successfully!",
            data: data
        });
    } catch (error) {
        console.error("Update Class Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// DELETE CLASS
// ======================================================
const deleteClass = async (req, res) => {
    try {
        const { id } = req.params;

        // STRICTLY EXTRACT fkUserId FROM THE REQUEST BODY
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required to delete."
            });
        }

        // Pass BOTH id and fkUserId to the service
        const data = await classService.deleteClass(id, fkUserId);

        res.json({
            success: true,
            message: "Class deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Class Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
// ======================================================
// DROPDOWN
// ======================================================
const getClassDropdown = async (req, res) => {
    try {
        const data = await classService.getClassDropdown();
        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Class Dropdown Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getClasses,
    getClassById,
    createClass,
    updateClass,
    deleteClass,
    getClassDropdown
};
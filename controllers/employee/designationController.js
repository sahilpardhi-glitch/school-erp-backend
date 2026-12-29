const designationService = require(
    "../../services/employee/designationService"
);

// ======================================================
// GET ALL DESIGNATIONS
// ======================================================
const getDesignations = async (req, res) => {
    try {
        const data = await designationService.getDesignations();

        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Designations Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// GET DESIGNATION BY ID
// ======================================================
const getDesignationById = async (req, res) => {
    try {
        const { id } = req.params;

        const data = await designationService.getDesignationById(id);

        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Designation By ID Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// CREATE DESIGNATION
// ======================================================
const createDesignation = async (req, res) => {
    try {
        const data = await designationService.createDesignation(req.body);

        res.status(201).json({
            success: true,
            message: "Designation inserted successfully!",
            data: data
        });
    } catch (error) {
        console.error("Create Designation Error:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// UPDATE DESIGNATION
// ======================================================
const updateDesignation = async (req, res) => {
    try {
        const { id } = req.params;

        const data = await designationService.updateDesignation(id, req.body);

        res.json({
            success: true,
            message: "Designation updated successfully!",
            data: data
        });
    } catch (error) {
        console.error("Update Designation Error:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// DELETE DESIGNATION
// ======================================================
const deleteDesignation = async (req, res) => {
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
        const data = await designationService.deleteDesignation(id, fkUserId);

        res.json({
            success: true,
            message: "Designation deleted successfully!",
            data: data
        });
    } catch (error) {
        console.error("Delete Designation Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// DESIGNATION DROPDOWN
// ======================================================
const getDesignationDropdown = async (req, res) => {
    try {
        const data = await designationService.getDesignationDropdown();

        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Designation Dropdown Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// EXPORT
// ======================================================
module.exports = {
    getDesignations,
    getDesignationById,
    createDesignation,
    updateDesignation,
    deleteDesignation,
    getDesignationDropdown
};
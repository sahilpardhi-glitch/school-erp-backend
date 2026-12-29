const subdepartmentService = require(
    "../../services/employee/subdepartmentService"
);

// ======================================================
// 1. GET ALL SUBDEPARTMENTS
// ======================================================
const getSubdepartments = async (req, res) => {
    try {
        const data = await subdepartmentService.getSubdepartments();

        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Subdepartments Error:", error);

        res.status(500).json({
            success: false,
            message: error.message || "Unable to load subdepartments."
        });
    }
};

// ======================================================
// 2. GET SUBDEPARTMENT BY ID
// ======================================================
const getSubdepartmentById = async (req, res) => {
    try {
        const { id } = req.params;

        const data = await subdepartmentService.getSubdepartmentById(id);

        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Subdepartment By ID Error:", error);

        res.status(500).json({
            success: false,
            message: error.message || "Unable to load subdepartment."
        });
    }
};

// ======================================================
// 3. CREATE SUBDEPARTMENT
// ======================================================
const createSubdepartment = async (req, res) => {
    try {
        const {
            subdepartmentName,
            departmentId,
            fkUserId
        } = req.body;

        const data = await subdepartmentService.createSubdepartment({
            subdepartmentName,
            departmentId,
            fkUserId: fkUserId || 1
        });

        res.status(201).json({
            success: true,
            message: "Subdepartment added successfully.",
            data: data
        });
    } catch (error) {
        console.error("Create Subdepartment Error:", error);

        res.status(400).json({
            success: false,
            message: error.message || "Unable to save subdepartment."
        });
    }
};

// ======================================================
// 4. UPDATE SUBDEPARTMENT
// ======================================================
const updateSubdepartment = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            subdepartmentName,
            departmentId,
            fkUserId
        } = req.body;

        const data = await subdepartmentService.updateSubdepartment(
            id,
            {
                subdepartmentName,
                departmentId,
                fkUserId: fkUserId || 1
            }
        );

        res.status(200).json({
            success: true,
            message: "Subdepartment updated successfully.",
            data: data
        });
    } catch (error) {
        console.error("Update Subdepartment Error:", error);

        res.status(400).json({
            success: false,
            message: error.message || "Unable to update subdepartment."
        });
    }
};

// ======================================================
// 5. DELETE SUBDEPARTMENT
// ======================================================
const deleteSubdepartment = async (req, res) => {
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
        const data = await subdepartmentService.deleteSubdepartment(id, fkUserId);

        res.json({
            success: true,
            message: "Subdepartment deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Subdepartment Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// 6. SUBDEPARTMENTS BY DEPARTMENT
// ======================================================
const getSubdepartmentsByDepartment = async (req, res) => {
    try {
        const { departmentId } = req.params;

        const data = await subdepartmentService.getSubdepartmentsByDepartment(departmentId);

        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Subdepartments By Department Error:", error);

        res.status(400).json({
            success: false,
            message: error.message || "Unable to load subdepartments."
        });
    }
};

// ======================================================
// EXPORT
// ======================================================
module.exports = {
    getSubdepartments,
    getSubdepartmentById,
    createSubdepartment,
    updateSubdepartment,
    deleteSubdepartment,
    getSubdepartmentsByDepartment
};
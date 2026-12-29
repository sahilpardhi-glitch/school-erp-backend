const departmentService = require(
    "../../services/employee/departmentService"
);

// ======================================================
// GET ALL DEPARTMENTS
// ======================================================
const getDepartments = async (req, res) => {
    try {
        const data = await departmentService.getDepartments();

        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Departments Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// GET DEPARTMENT BY ID
// ======================================================
const getDepartmentById = async (req, res) => {
    try {
        const { id } = req.params;

        const data = await departmentService.getDepartmentById(id);

        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Department By ID Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// CREATE DEPARTMENT
// ======================================================
const createDepartment = async (req, res) => {
    try {
        const data = await departmentService.createDepartment(req.body);

        res.status(201).json({
            success: true,
            message: "Department inserted successfully!",
            data: data
        });
    } catch (error) {
        console.error("Create Department Error:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// UPDATE DEPARTMENT
// ======================================================
const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;

        const data = await departmentService.updateDepartment(id, req.body);

        res.json({
            success: true,
            message: "Department updated successfully!",
            data: data
        });
    } catch (error) {
        console.error("Update Department Error:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// DELETE DEPARTMENT
// ======================================================
const deleteDepartment = async (req, res) => {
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
        const data = await departmentService.deleteDepartment(id, fkUserId);

        res.json({
            success: true,
            message: "Department deleted successfully!",
            data: data
        });
    } catch (error) {
        console.error("Delete Department Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// DEPARTMENT DROPDOWN
// ======================================================
const getDepartmentDropdown = async (req, res) => {
    try {
        const data = await departmentService.getDepartmentDropdown();

        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Department Dropdown Error:", error);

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
    getDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getDepartmentDropdown
};
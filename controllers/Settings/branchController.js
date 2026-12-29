const branchService = require("../../services/Settings/branchService");

// ======================================================
// GET ALL BRANCHES
// ======================================================
const getBranches = async (req, res) => {
    try {
        const data = await branchService.getBranches();
        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Branches Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// GET BRANCH BY ID
// ======================================================
const getBranchById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await branchService.getBranchById(id);
        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Branch By ID Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// CREATE BRANCH
// ======================================================
const createBranch = async (req, res) => {
    try {
        const data = await branchService.createBranch(req.body);

        res.status(201).json({
            success: true,
            message: "Branch inserted successfully!",
            data: data
        });
    } catch (error) {
        console.error("Create Branch Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// UPDATE BRANCH
// ======================================================
const updateBranch = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await branchService.updateBranch(id, req.body);

        res.json({
            success: true,
            message: "Branch updated successfully!",
            data: data
        });
    } catch (error) {
        console.error("Update Branch Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// DELETE BRANCH
// ======================================================
const deleteBranch = async (req, res) => {
    try {
        const { id } = req.params;
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required to delete."
            });
        }

        const data = await branchService.deleteBranch(id, fkUserId);

        res.json({
            success: true,
            message: "Branch deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Branch Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// DROPDOWN
// ======================================================
const getBranchDropdown = async (req, res) => {
    try {
        const data = await branchService.getBranchDropdown();
        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Branch Dropdown Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getBranches,
    getBranchById,
    createBranch,
    updateBranch,
    deleteBranch,
    getBranchDropdown
};
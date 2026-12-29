const branchRepository = require("../../repositories/Settings/branchRepository");

// ======================================================
// GET ALL BRANCHES
// ======================================================
const getBranches = async () => {
    return await branchRepository.getBranches();
};

// ======================================================
// GET BRANCH BY ID
// ======================================================
const getBranchById = async (id) => {
    const data = await branchRepository.getBranchById(id);
    if (!data) {
        throw new Error("Branch not found");
    }
    return data;
};

// ======================================================
// CREATE BRANCH
// ======================================================
const createBranch = async (branchData) => {
    return await branchRepository.createBranch(branchData);
};

// ======================================================
// UPDATE BRANCH
// ======================================================
const updateBranch = async (id, branchData) => {
    const data = await branchRepository.updateBranch(id, branchData);
    if (!data) {
        throw new Error("Branch not found to update");
    }
    return data;
};

// ======================================================
// DELETE BRANCH
// ======================================================
const deleteBranch = async (id, fkUserId) => {
    const data = await branchRepository.deleteBranch(id, fkUserId);
    if (!data) {
        throw new Error("Branch not found to delete");
    }
    return data;
};

// ======================================================
// DROPDOWN
// ======================================================
const getBranchDropdown = async () => {
    return await branchRepository.getBranchDropdown();
};

module.exports = {
    getBranches,
    getBranchById,
    createBranch,
    updateBranch,
    deleteBranch,
    getBranchDropdown
};
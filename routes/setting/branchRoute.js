const express = require("express");
const router = express.Router();
const branchController = require("../../controllers/Settings/branchController");

// ======================================================
// ROUTES
// ======================================================

// Dropdown route must go BEFORE /:id
router.get("/dropdown/list", branchController.getBranchDropdown);

router.get("/", branchController.getBranches);
router.get("/:id", branchController.getBranchById);
router.post("/", branchController.createBranch);
router.put("/:id", branchController.updateBranch);
router.delete("/:id", branchController.deleteBranch);

module.exports = router;
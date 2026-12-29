const express = require("express");
const router = express.Router();

const designationController = require(
    "../../controllers/employee/designationController"
);

// ======================================================
// DESIGNATION DROPDOWN
// ======================================================
router.get(
    "/dropdown/list",
    designationController.getDesignationDropdown
);

// ======================================================
// GET ALL DESIGNATIONS
// ======================================================
router.get(
    "/",
    designationController.getDesignations
);

// ======================================================
// GET DESIGNATION BY ID
// ======================================================
router.get(
    "/:id",
    designationController.getDesignationById
);

// ======================================================
// CREATE DESIGNATION
// ======================================================
router.post(
    "/",
    designationController.createDesignation
);

// ======================================================
// UPDATE DESIGNATION
// ======================================================
router.put(
    "/:id",
    designationController.updateDesignation
);

// ======================================================
// DELETE DESIGNATION
// ======================================================
router.delete(
    "/:id",
    designationController.deleteDesignation
);

module.exports = router;
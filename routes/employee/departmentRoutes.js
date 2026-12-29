const express = require("express");
const router = express.Router();

const departmentController = require(
    "../../controllers/employee/departmentController"
);

// ======================================================
// DEPARTMENT DROPDOWN
// ======================================================
router.get(
    "/dropdown/list",
    departmentController.getDepartmentDropdown
);

// ======================================================
// GET ALL DEPARTMENTS
// ======================================================
router.get(
    "/",
    departmentController.getDepartments
);

// ======================================================
// GET DEPARTMENT BY ID
// ======================================================
router.get(
    "/:id",
    departmentController.getDepartmentById
);

// ======================================================
// CREATE DEPARTMENT
// ======================================================
router.post(
    "/",
    departmentController.createDepartment
);

// ======================================================
// UPDATE DEPARTMENT
// ======================================================
router.put(
    "/:id",
    departmentController.updateDepartment
);

// ======================================================
// DELETE DEPARTMENT
// ======================================================
router.delete(
    "/:id",
    departmentController.deleteDepartment
);

module.exports = router;
const express = require("express");
const router = express.Router();

const subdepartmentController = require(
    "../../controllers/employee/subdepartmentController"
);

// ======================================================
// GET ALL SUBDEPARTMENTS
// ======================================================
router.get("/", subdepartmentController.getSubdepartments);

// ======================================================
// GET SUBDEPARTMENTS BY DEPARTMENT
// IMPORTANT: Keep this BEFORE /:id
// ======================================================
router.get(
    "/department/:departmentId",
    subdepartmentController.getSubdepartmentsByDepartment
);

// ======================================================
// GET SUBDEPARTMENT BY ID
// ======================================================
router.get("/:id", subdepartmentController.getSubdepartmentById);

// ======================================================
// CREATE SUBDEPARTMENT
// ======================================================
router.post("/", subdepartmentController.createSubdepartment);

// ======================================================
// UPDATE SUBDEPARTMENT
// ======================================================
router.put("/:id", subdepartmentController.updateSubdepartment);

// ======================================================
// DELETE SUBDEPARTMENT
// ======================================================
router.delete("/:id", subdepartmentController.deleteSubdepartment);

module.exports = router;
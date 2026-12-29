const express = require("express");
const router = express.Router();

const employeeController = require("../../controllers/employee/employeeController");
const dynamicUpload = require("../../middleware/uploadMiddleware");

// Upload middleware configured for employee temporary storage
const uploadEmployee = dynamicUpload("employee/temp");

// ======================================================
// EMPLOYEE ROUTES
// ======================================================

// 1. Generate unique employee code
router.get("/generate-code", employeeController.generateEmployeeCode);

// 2. Fetch all master dropdowns for Add/Edit form
router.get("/dropdowns/list", employeeController.getEmployeeDropdowns);

// 3. Get inactive employees (Must be placed BEFORE /:id to prevent route hijacking)
router.get("/inactive", employeeController.getInactiveEmployees);

// 4. Get all active employees
router.get("/", employeeController.getEmployees);

// 5. Create employee (With multipart file uploads)
router.post(
    "/",
    uploadEmployee.fields([
        { name: 'employeePhoto', maxCount: 1 },
        { name: 'relievingLetter', maxCount: 1 },
        { name: 'degree', maxCount: 1 },
        { name: 'markSheet', maxCount: 1 },
        { name: 'salarySlip', maxCount: 1 }
    ]),
    employeeController.createEmployee
);

// 6. Get employee by ID
router.get("/:id", employeeController.getEmployeeById);

// 7. Update employee (Updated to standard REST PUT /:id)
router.put(
    "/:id",
    uploadEmployee.fields([
        { name: 'employeePhoto', maxCount: 1 },
        { name: 'relievingLetter', maxCount: 1 },
        { name: 'degree', maxCount: 1 },
        { name: 'markSheet', maxCount: 1 },
        { name: 'salarySlip', maxCount: 1 }
    ]),
    employeeController.updateEmployee
);

// 8. Rejoin employee
router.patch("/:id/rejoin", employeeController.rejoinEmployee);

// 9. Delete employee
router.delete("/:id", employeeController.deleteEmployee);

module.exports = router;
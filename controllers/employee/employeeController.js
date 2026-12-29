const employeeService = require("../../services/employee/employeeService");

const generateEmployeeCode = async (req, res) => {
    try {
        const data = await employeeService.generateEmployeeCode();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Generate Employee Code Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getEmployeeDropdowns = async (req, res) => {
    try {
        const data = await employeeService.getEmployeeDropdowns();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Employee Dropdowns Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// const createEmployee = async (req, res) => {
//     try {
//         const data = await employeeService.createEmployee(req.body, req.files);
//         res.status(201).json({
//             success: true,
//             message: "Employee registered successfully!",
//             data: data
//         });
//     } catch (error) {
//         console.error("Create Employee Error:", error);
//         res.status(400).json({ success: false, message: error.message });
//     }
// };
// ======================================================
// CREATE STUDENT (Updated for File Uploads)
// ======================================================
const createEmployee = async (req, res) => {
    try {
        const employeeData = { ...req.body };

        // ✅ No silent fallback to 1 — require a real user id
        const fkUserId = req.body.userId || (req.user ? req.user.id : null);

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        employeeData.fkUserId = fkUserId;

        if (req.files) {
            if (req.files['employeePhoto']) {
                employeeData.employeePhoto = req.files['employeePhoto'][0].filename;
            }
            if (req.files['relievingLetter']) {
                employeeData.relievingLetter = req.files['relievingLetter'][0].filename;
            }
            if (req.files['degree']) {
                employeeData.degree = req.files['degree'][0].filename;
            }
            if (req.files['markSheet']) {
                employeeData.markSheet = req.files['markSheet'][0].filename;
            }
            if (req.files['salarySlip']) {
                employeeData.salarySlip = req.files['salarySlip'][0].filename;
            }
        }

        console.log("👉 Final Data going to Service:", employeeData);

        const result = await employeeService.createEmployee(employeeData);

        res.status(201).json({
            success: true,
            message: "employee registered successfully! 🎉",
            data: result
        });

    } catch (error) {
        console.error("Error creating employee:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to register employee."
        });
    }
};
// --- NEWLY ADDED FUNCTIONS ---

const getEmployees = async (req, res) => {
    try {
        const data = await employeeService.getEmployees();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Employees Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getEmployeeById = async (req, res) => {
    try {
        const data = await employeeService.getEmployeeById(req.params.id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Employee By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteEmployee = async (req, res) => {
    try {
        const fkUserId = req.body?.fkUserId;
        if (!fkUserId) {
            return res.status(400).json({ success: false, message: "User ID is required to delete." });
        }
        const data = await employeeService.deleteEmployee(req.params.id, fkUserId);
        res.json({ success: true, message: "Employee deleted successfully!", data: data });
    } catch (error) {
        console.error("Delete Employee Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};
// const updateEmployee = async (req, res) => {
//     try {
//         const data = await employeeService.updateEmployee(req.params.id, req.body, req.files);
//         res.status(200).json({
//             success: true,
//             message: "Employee updated successfully!",
//             data: data
//         });
//     } catch (error) {
//         console.error("Update Employee Error:", error);
//         res.status(400).json({ success: false, message: error.message });
//     }
// };
// ======================================================
// UPDATE EMPLOYEE (With File Uploads)
// ======================================================
const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const employeeData = { ...req.body };

        const fkUserId = req.body.userId || (req.user ? req.user.id : null);

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        employeeData.fkUserId = fkUserId;

        if (req.files) {
            if (req.files['employeePhoto']) {
                employeeData.employeePhoto = req.files['employeePhoto'][0].filename;
            }
            if (req.files['relievingLetter']) {
                employeeData.relievingLetter = req.files['relievingLetter'][0].filename;
            }
            if (req.files['degree']) {
                employeeData.degree = req.files['degree'][0].filename;
            }
            if (req.files['markSheet']) {
                employeeData.markSheet = req.files['markSheet'][0].filename;
            }
            if (req.files['salarySlip']) {
                employeeData.salarySlip = req.files['salarySlip'][0].filename;
            }
        }

        const result = await employeeService.updateEmployee(id, employeeData);

        res.status(200).json({
            success: true,
            message: "Employee updated successfully! 🔄",
            data: result
        });

    } catch (error) {
        console.error("Error updating student:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to update student."
        });
    }
};


const getInactiveEmployees = async (req, res) => {
    try {
        const data = await employeeService.getInactiveEmployees();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Inactive Employees Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const rejoinEmployee = async (req, res) => {
    try {
        const fkUserId = req.body?.fkUserId;
        if (!fkUserId) {
            return res.status(400).json({ success: false, message: "User ID is required to rejoin." });
        }
        const data = await employeeService.rejoinEmployee(req.params.id, fkUserId);
        res.json({ success: true, message: "Employee rejoined successfully!", data: data });
    } catch (error) {
        console.error("Rejoin Employee Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = {
    generateEmployeeCode,
    getEmployeeDropdowns,
    createEmployee,
    getEmployees,
    getEmployeeById,
    deleteEmployee,
    updateEmployee,
    getInactiveEmployees, // <-- Add this
    rejoinEmployee        // <-- Add this
};
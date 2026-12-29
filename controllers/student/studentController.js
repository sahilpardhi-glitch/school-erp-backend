const studentService = require("../../services/student/studentService");

// ======================================================
// SEARCH ENQUIRY FOR STUDENT REGISTRATION
// ======================================================
const searchEnquiryForAdmission = async (req, res) => {
    try {
        const { enquiryNo } = req.params;

        if (!enquiryNo) {
            return res.status(400).json({
                success: false,
                message: "Enquiry number is required."
            });
        }

        const result = await studentService.searchEnquiryForAdmission(enquiryNo);

        res.json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error("Search Enquiry Error:", error);
        res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// CREATE STUDENT (Updated for File Uploads)
// ======================================================
const createStudent = async (req, res) => {
    try {
        const studentData = { ...req.body };

        // ✅ No silent fallback to 1 — require a real user id
        const fkUserId = req.body.userId || (req.user ? req.user.id : null);

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        studentData.fkUserId = fkUserId;

        if (req.files) {
            if (req.files['studentPhoto']) {
                studentData.studentPhoto = req.files['studentPhoto'][0].filename;
            }
            if (req.files['castCertificate']) {
                studentData.castCertificate = req.files['castCertificate'][0].filename;
            }
            if (req.files['tcCertificate']) {
                studentData.tcCertificate = req.files['tcCertificate'][0].filename;
            }
            if (req.files['birthCertificate']) {
                studentData.birthCertificate = req.files['birthCertificate'][0].filename;
            }
            if (req.files['optionalDoc']) {
                studentData.optionalDoc = req.files['optionalDoc'][0].filename;
            }
            if (req.files['Aadhaarfront']) {
                studentData.Aadhaarfront = req.files['Aadhaarfront'][0].filename;
            }
            if (req.files['Aadhaarback']) {
                studentData.Aadhaarback = req.files['Aadhaarback'][0].filename;
            }
        }

        console.log("👉 Final Data going to Service:", studentData);

        const result = await studentService.createStudent(studentData);

        res.status(201).json({
            success: true,
            message: "Student registered successfully! 🎉",
            data: result
        });

    } catch (error) {
        console.error("Error creating student:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to register student."
        });
    }
};

// ======================================================
// UPDATE STUDENT (With File Uploads)
// ======================================================
const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const studentData = { ...req.body };

        const fkUserId = req.body.userId || (req.user ? req.user.id : null);

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        studentData.fkUserId = fkUserId;

        if (req.files) {
            if (req.files['studentPhoto']) {
                studentData.studentPhoto = req.files['studentPhoto'][0].filename;
            }
            if (req.files['castCertificate']) {
                studentData.castCertificate = req.files['castCertificate'][0].filename;
            }
            if (req.files['tcCertificate']) {
                studentData.tcCertificate = req.files['tcCertificate'][0].filename;
            }
            if (req.files['birthCertificate']) {
                studentData.birthCertificate = req.files['birthCertificate'][0].filename;
            }
            if (req.files['optionalDoc']) {
                studentData.optionalDoc = req.files['optionalDoc'][0].filename;
            }
            if (req.files['Aadhaarfront']) {
                studentData.Aadhaarfront = req.files['Aadhaarfront'][0].filename;
            }
            if (req.files['Aadhaarback']) {
                studentData.Aadhaarback = req.files['Aadhaarback'][0].filename;
            }
        }

        const result = await studentService.updateStudent(id, studentData);

        res.status(200).json({
            success: true,
            message: "Student updated successfully! 🔄",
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

// ======================================================
// GET STUDENT LIST
// ======================================================

const getStudentList = async (req, res) => {
    try {

        const { classId } = req.params;

        console.log("Student List Class ID:", classId);

        const students =
            await studentService.getStudentList(classId);

        res.status(200).json({
            success: true,
            data: students
        });

    } catch (error) {

        console.error(
            "Get Student List Error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Error fetching students",
            error: error.message
        });
    }
};

const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { fkUserId } = req.body;
        const result = await studentService.deleteStudent(id, fkUserId);
        res.status(200).json({ success: true, message: "Student deleted successfully!", data: result });
    } catch (error) {
        console.error("Error deleting student:", error);
        if (error.message === "Student not found.") {
            return res.status(404).json({ success: false, message: "Student not found!" });
        }
        res.status(500).json({ success: false, message: "Error deleting student", error: error.message });
    }
};

// Inside studentController.js
const getStudentById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("Get Student By ID:", id);

        // ❌ Change getStudentId to getStudentById
        const student = await studentService.getStudentById(id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            data: student
        });

    } catch (error) {
        console.error("Get Student By ID Error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching student details",
            error: error.message
        });
    }
};
// ======================================================
// 3. GET STUDENT BY Class and Session
// ======================================================
const getStudentDropdownByClass = async (req, res) => {
    try {
        const { classId, sessionId } = req.params;
        const data = await studentService.getStudentDropdownByClass(classId, sessionId);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Allocated Students Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    searchEnquiryForAdmission,
    createStudent,
    getStudentList,
    deleteStudent,
    getStudentById,
    updateStudent,
    getStudentDropdownByClass
};
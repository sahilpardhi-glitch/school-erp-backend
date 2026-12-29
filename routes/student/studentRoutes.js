const express = require("express");
const router = express.Router();
const studentController = require("../../controllers/student/studentController");


const dynamicUpload = require("../../middleware/uploadMiddleware");
const uploadStudent = dynamicUpload("student/temp");

// ======================================================
// SEARCH ENQUIRY
// ======================================================
router.get(
    "/enquiry/search/:enquiryNo",
    studentController.searchEnquiryForAdmission
);

// ======================================================
// GET STUDENT LIST
// ======================================================
router.get(
    "/list/:classId",
    studentController.getStudentList
);

// ======================================================
// CREATE STUDENT (With File Uploads)
// ======================================================
router.post(
    "/",
    uploadStudent.fields([
        { name: 'studentPhoto', maxCount: 1 },
        { name: 'castCertificate', maxCount: 1 },
        { name: 'tcCertificate', maxCount: 1 },
        { name: 'birthCertificate', maxCount: 1 },
        { name: 'optionalDoc', maxCount: 1 },
        { name: 'Aadhaarfront', maxCount: 1 },
        { name: 'Aadhaarback', maxCount: 1 }
    ]),
    studentController.createStudent
);

// ======================================================
// UPDATE STUDENT (With File Uploads)
// ======================================================
router.put(
    "/update/:id",
    uploadStudent.fields([
        { name: 'studentPhoto', maxCount: 1 },
        { name: 'castCertificate', maxCount: 1 },
        { name: 'tcCertificate', maxCount: 1 },
        { name: 'birthCertificate', maxCount: 1 },
        { name: 'optionalDoc', maxCount: 1 },
        { name: 'Aadhaarfront', maxCount: 1 },
        { name: 'Aadhaarback', maxCount: 1 }
    ]),
    studentController.updateStudent
);

// ======================================================
// GET STUDENT BY ID
// ======================================================
router.get("/:id", studentController.getStudentById);
// ======================================================
// GET STUDENT BY class and session
// ======================================================
router.get("/students-by-class/:classId/:sessionId", studentController.getStudentDropdownByClass);

// DELETE STUDENT (Soft Delete)
// ======================================================
router.delete(
    "/:id",
    studentController.deleteStudent
);

module.exports = router;
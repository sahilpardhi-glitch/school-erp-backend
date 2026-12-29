// studentHistoryRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../../controllers/student/studentHistoryController");

router.get("/search", controller.searchStudents);
router.get("/history/term-result", controller.getTermResult);
router.get("/:studentId/history", controller.getStudentHistory);

module.exports = router;
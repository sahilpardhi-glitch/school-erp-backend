const express = require("express");
const router = express.Router();

const {
    getDaywiseAttendance
} = require("../controllers/attendanceController");


// ======================================================
// GET DAY WISE ATTENDANCE
// GET /api/attendance/daywise?courseId=...&classId=...&date=DD/MM/YYYY&action=1|2
// ======================================================
router.get(
    "/daywise",
    getDaywiseAttendance
);


module.exports = router;

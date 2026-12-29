const attendanceRepository = require("../repositories/attendanceRepository");


// ======================================================
// GET DAY WISE ATTENDANCE
// ======================================================

const getDaywiseAttendance = async (courseId, classId, date, action) => {
    return await attendanceRepository.getDaywiseAttendance(
        courseId,
        classId,
        date,
        action
    );
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {
    getDaywiseAttendance
};

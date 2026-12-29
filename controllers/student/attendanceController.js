const attendanceService = require("../services/attendanceService");


// ======================================================
// GET DAY WISE ATTENDANCE
// Matches: FillGrid() in the .aspx page
// ======================================================

const getDaywiseAttendance = async (req, res) => {

    try {
        const { courseId, classId, date, action } = req.query;

        if (!courseId || !classId || !date) {
            return res.status(400).json({
                success: false,
                message: "courseId, classId and date are required."
            });
        }

        // Convert dd/mm/yyyy (sent from frontend) -> yyyy-mm-dd for Postgres
        const [dd, mm, yyyy] = date.split("/");
        const isoDate = `${yyyy}-${mm}-${dd}`;

        const result = await attendanceService.getDaywiseAttendance(
            courseId,
            classId,
            isoDate,
            action
        );

        res.status(200).json({
            success: true,
            data: result.rows,
            presentCount: result.presentCount,
            absentCount: result.absentCount
        });

    } catch (error) {

        console.error("Get Daywise Attendance Error:", error);

        res.status(500).json({
            success: false,
            message: "Error fetching attendance",
            error: error.message
        });

    }
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {
    getDaywiseAttendance
};

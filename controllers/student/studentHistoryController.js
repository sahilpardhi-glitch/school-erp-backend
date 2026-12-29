// studentHistoryController.js
const repo = require("../../repositories/student/studentHistoryRepository");

const searchStudents = async (req, res) => {
    try {
        const q = req.query.q || "";
        if (q.trim().length < 2) {
            return res.status(200).json({ success: true, data: [] });
        }
        const data = await repo.searchStudentsByName(q);
        return res.status(200).json({ success: true, data });
    } catch (err) {
        console.error("Search Students Error:", err);
        return res.status(500).json({ success: false, message: "Failed to search students." });
    }
};

const getStudentHistory = async (req, res) => {
    try {
        const data = await repo.getStudentFullHistory(req.params.studentId);
        if (!data.profile) {
            return res.status(404).json({ success: false, message: "Student not found." });
        }
        return res.status(200).json({ success: true, data });
    } catch (err) {
        console.error("Get Student History Error:", err);
        return res.status(500).json({ success: false, message: "Failed to load student history." });
    }
};
const getTermResult = async (req, res) => {
    try {
        const { studentId, sessionId, classId, term } = req.query;
        if (!studentId || !sessionId || !classId || !term) {
            return res.status(400).json({ success: false, message: "studentId, sessionId, classId, and term are required." });
        }
        const data = await repo.getTermResultDetails(studentId, sessionId, classId, term);
       // const data = await studentHistoryRepo.getTermResultDetails(studentId, sessionId, classId, term);
        return res.status(200).json({ success: true, data });

    } catch (error) {
        console.error("getTermResult error:", error);
        return res.status(500).json({ success: false, message: "Failed to fetch term result." });
    }
};

module.exports = { searchStudents, getStudentHistory,getTermResult};
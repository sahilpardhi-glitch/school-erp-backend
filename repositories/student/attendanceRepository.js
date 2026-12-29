const pool = require("../config/db"); // adjust path to match your actual db config file


// ======================================================
// GET DAY WISE ATTENDANCE
// Converted from FillGrid() stored procedure logic (SQL Server -> PostgreSQL)
// ======================================================

const getDaywiseAttendance = async (courseId, classId, date, action) => {

    // action: "1" = Present, "2" = Absent, "" or other = All

    let actionFilter = "";

    if (action === "1") {
        // Present -> must have a matching RFID record
        actionFilter = "AND tra.fk_id IS NOT NULL";
    } else if (action === "2") {
        // Absent -> no matching RFID record
        actionFilter = "AND tra.fk_id IS NULL";
    }
    // else: no filter -> both Present and Absent rows returned

    const query = `
        SELECT
            tsm.pk_student_m AS "pkid",
            ROW_NUMBER() OVER (ORDER BY tsm.pk_student_m) AS "sno",
            TRIM(
                CONCAT(
                    tsm.v_s_fname, ' ',
                    COALESCE(tsm.v_s_mname, ''), ' ',
                    COALESCE(tsm.v_s_lname, '')
                )
            ) AS "studentName",
            CASE WHEN tra.fk_id IS NOT NULL THEN 'Present' ELSE 'Absent' END AS "action",
            COALESCE(TO_CHAR(tra.in_time, 'HH24:MI:SS'), '-') AS "in",
            COALESCE(TO_CHAR(tra.out_time, 'HH24:MI:SS'), '-') AS "out"
        FROM tbl_student_m tsm
        LEFT JOIN (
            SELECT *
            FROM tbl_rfid_attendance
            WHERE c_type = 'S'
              AND dt_date::date = $3::date
        ) tra ON tra.fk_id = tsm.pk_student_m
        INNER JOIN tbl_student_c tsc
            ON tsm.pk_student_m = tsc.fk_student_m
        WHERE tsc.fk_sessionid = (
                SELECT pk_session_m FROM tbl_session_m WHERE c_status = true
              )
          AND tsc.fk_courseid = $1
          AND tsc.fk_classid = $2
          AND tsc.b_currentclass = true
          AND tsm.b_tc = false
          AND tsm.c_status = true
          ${actionFilter}
        ORDER BY "studentName"
    `;

    const result = await pool.query(query, [courseId, classId, date]);

    const presentCount = result.rows.filter(r => r.action === "Present").length;
    const absentCount = result.rows.filter(r => r.action === "Absent").length;

    return {
        rows: result.rows,
        presentCount,
        absentCount
    };
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {
    getDaywiseAttendance
};

const pool = require("../../../config/db");

// ======================================================
// 1. GET ALL ACTIVE COURSES
// ======================================================
const getCourses = async () => {
    const query = `
        SELECT
            pk_course_m AS courseid,
            v_coursename AS coursename
        FROM tbl_course_m
        WHERE b_isdelete = false
        ORDER BY pk_course_m DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// 2. GET COURSE BY ID
// ======================================================
const getCourseById = async (courseId) => {
    const query = `
        SELECT
            pk_course_m AS courseid,
            v_coursename AS coursename,
            b_isdelete AS status
        FROM tbl_course_m
        WHERE pk_course_m = $1 AND b_isdelete = false
    `;
    const result = await pool.query(query, [courseId]);

    if (result.rows.length === 0) {
        throw new Error("Course not found.");
    }
    return result.rows[0];
};

// ======================================================
// 3. CREATE COURSE
// ======================================================
const createCourse = async (courseData) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Validate Course Name
        if (!courseData.courseName || !courseData.courseName.trim()) {
            throw new Error("Course Name is required.");
        }

        // 2. STRICT USER ID VALIDATION
        if (!courseData.fkUserId) {
            throw new Error("User ID is required to create a course.");
        }

        const courseName = courseData.courseName.trim();
        const fkUserId = courseData.fkUserId;

        // 3. CHECK DUPLICATE
        const checkQuery = `
            SELECT pk_course_m
            FROM tbl_course_m
            WHERE LOWER(TRIM(v_coursename)) = LOWER(TRIM($1))
            AND b_isdelete = TRUE LIMIT 1
        `;
        const checkResult = await client.query(checkQuery, [courseName]);
        if (checkResult.rows.length > 0) {
            throw new Error("Course name already exists.");
        }

        // 4. INSERT
        const insertQuery = `
            INSERT INTO tbl_course_m (
                v_coursename, b_isdelete, dt_createdon, fk_userid
            ) VALUES (
                $1, TRUE, CURRENT_TIMESTAMP, $2
            )
            RETURNING
                pk_course_m AS courseid,
                v_coursename AS coursename,
                b_isdelete AS status
        `;
        const result = await client.query(insertQuery, [courseName, fkUserId]);

        await client.query("COMMIT");
        return result.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

// ======================================================
// 4. UPDATE COURSE
// ======================================================
const updateCourse = async (courseId, courseData) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Validate Course Name
        if (!courseData.courseName || !courseData.courseName.trim()) {
            throw new Error("Course Name is required.");
        }

        // 2. STRICT USER ID VALIDATION
        if (!courseData.fkUserId) {
            throw new Error("User ID is required to update a course.");
        }

        const courseName = courseData.courseName.trim();
        const fkUserId = courseData.fkUserId;

        // 3. CHECK DUPLICATE
        const checkQuery = `
            SELECT pk_course_m
            FROM tbl_course_m
            WHERE LOWER(TRIM(v_coursename)) = LOWER(TRIM($1))
            AND pk_course_m <> $2 AND b_isdelete = TRUE LIMIT 1
        `;
        const checkResult = await client.query(checkQuery, [courseName, courseId]);
        if (checkResult.rows.length > 0) {
            throw new Error("Course name already exists.");
        }

        // 4. UPDATE
        const updateQuery = `
            UPDATE tbl_course_m
            SET
                v_coursename = $1,
                b_isdelete = false,
                dt_updatedon = CURRENT_TIMESTAMP,
                fk_userid = $2
            WHERE pk_course_m = $3 AND b_isdelete = false
            RETURNING
                pk_course_m AS courseid,
                v_coursename AS coursename,
                b_isdelete AS status
        `;
        const result = await client.query(updateQuery, [courseName, fkUserId, courseId]);

        if (result.rows.length === 0) {
            throw new Error("Course not found.");
        }

        await client.query("COMMIT");
        return result.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

// ======================================================
// 5. DELETE COURSE
// ======================================================
const deleteCourse = async (id, fkUserId) => {

    // STRICT VALIDATION
    if (!fkUserId) {
        throw new Error("User ID is required to delete a course.");
    }

    const query = `
        UPDATE tbl_course_m
        SET
            b_isdelete = true,
            fk_userid = $2,
            dt_updatedon = CURRENT_TIMESTAMP
        WHERE pk_course_m = $1
        RETURNING
            pk_course_m AS courseid,
            v_coursename AS coursename,
            b_isdelete AS status
    `;

    const result = await pool.query(query, [id, fkUserId]);

    if (result.rows.length === 0) {
        throw new Error("Course not found.");
    }

    return result.rows[0];
};

// ======================================================
// 6. COURSE DROPDOWN
// ======================================================
const getCourseDropdown = async () => {
    const query = `
        SELECT
            pk_course_m AS value,
            v_coursename AS label
        FROM tbl_course_m
        WHERE b_isdelete = false
        ORDER BY v_coursename ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// EXPORT ALL FUNCTIONS
// ======================================================
module.exports = {
    getCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    getCourseDropdown
};
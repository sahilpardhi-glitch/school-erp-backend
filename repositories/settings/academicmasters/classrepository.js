const pool = require("../../../config/db");

// ======================================================
// GET ALL CLASSES (With Course Name)
// ======================================================
const getClasses = async () => {
    const query = `
        SELECT 
            cls.pk_class_m AS id, 
            cls.v_classname AS "className", 
            cls.fk_course_m AS "courseId",
            crs.v_coursename AS "courseName",
            cls.b_isdelete AS "status" 
        FROM tbl_class_m cls
        LEFT JOIN tbl_course_m crs ON cls.fk_course_m = crs.pk_course_m
        WHERE cls.b_isdelete = false
        ORDER BY cls.pk_class_m DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET CLASS BY ID
// ======================================================
const getClassById = async (id) => {
    const query = `
        SELECT 
            cls.pk_class_m AS id, 
            cls.v_classname AS "className",
            cls.fk_course_m AS "courseId", 
            crs.v_coursename AS "courseName",
            cls.b_isdelete AS "status" 
        FROM tbl_class_m cls
        LEFT JOIN tbl_course_m crs ON cls.fk_course_m = crs.pk_course_m
        WHERE cls.pk_class_m = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE CLASS
// ======================================================
const createClass = async (classData) => {
    // STRICT USER ID VALIDATION
    if (!classData.fkUserId) {
        throw new Error("User ID is required to create a class.");
    }

    const fkUserId = classData.fkUserId;
    const { className, courseId, status } = classData;

    // FIX: 'status' ko 'c_status' me save kiya, aur 'b_isdelete' ko hamesha 'false' rakha
    const query = `
        INSERT INTO tbl_class_m 
        (v_classname, fk_course_m, c_status, b_isdelete, dt_createdon, fk_userid) 
        VALUES ($1, $2, $3, false, CURRENT_TIMESTAMP, $4) 
        RETURNING pk_class_m AS id, v_classname AS "className", fk_course_m AS "courseId", c_status AS "status"
    `;
    const result = await pool.query(query, [className, courseId, status, fkUserId]);
    return result.rows[0];
};

// ======================================================
// UPDATE CLASS
// ======================================================
const updateClass = async (id, classData) => {
    // STRICT USER ID VALIDATION
    if (!classData.fkUserId) {
        throw new Error("User ID is required to update a class.");
    }

    const fkUserId = classData.fkUserId;
    const { className, courseId, status } = classData;

    // FIX: Update karte waqt bhi 'status' ko 'c_status' me update karna hai
    const query = `
        UPDATE tbl_class_m 
        SET v_classname = $1, fk_course_m = $2, c_status = $3, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $4
        WHERE pk_class_m = $5 
        RETURNING pk_class_m AS id, v_classname AS "className", fk_course_m AS "courseId", c_status AS "status"
    `;
    const result = await pool.query(query, [className, courseId, status, fkUserId, id]);
    return result.rows[0];
};

// ======================================================
// SOFT DELETE CLASS
// ======================================================
const deleteClass = async (id, fkUserId) => {
    // STRICT VALIDATION
    if (!fkUserId) {
        throw new Error("User ID is required to delete a class.");
    }

    const query = `
        UPDATE tbl_class_m 
        SET 
            b_isdelete = true, 
            dt_updatedon = CURRENT_TIMESTAMP, 
            fk_userid = $2
        WHERE pk_class_m = $1 
        RETURNING pk_class_m AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

// ======================================================
// DROPDOWN (For mapping classes to other entities later)
// ======================================================
const getClassDropdown = async () => {
    const query = `
        SELECT 
            pk_class_m AS "value", 
            v_classname AS "label" 
        FROM tbl_class_m 
        WHERE b_isdelete = false 
        ORDER BY v_classname ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

module.exports = {
    getClasses,
    getClassById,
    createClass,
    updateClass,
    deleteClass,
    getClassDropdown
};
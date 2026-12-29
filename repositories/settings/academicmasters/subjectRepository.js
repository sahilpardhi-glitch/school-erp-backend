const pool = require("../../../config/db");

// ======================================================
// GET ALL SUBJECTS
// ======================================================
const getSubjects = async () => {
    const query = `
        SELECT 
            pk_subject_m AS id, 
            pk_subject_m AS subjectid,
            v_subjectname AS "subjectName",
            v_remark AS remark
        FROM tbl_subject_m 
        WHERE b_isdelete = false
        ORDER BY pk_subject_m DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET SUBJECT BY ID
// ======================================================
const getSubjectById = async (id) => {
    const query = `
        SELECT 
            pk_subject_m AS id, 
            v_subjectname AS "subjectName",
            v_remark AS remark
        FROM tbl_subject_m 
        WHERE pk_subject_m = $1 AND b_isdelete = false
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE SUBJECT
// ======================================================
const createSubject = async (subjectData) => {
    const fkUserId = subjectData.fkUserId || 1;
    // status hata diya gaya hai, remark add kiya hai
    const { subjectName, remark } = subjectData;

    const query = `
        INSERT INTO tbl_subject_m 
        (v_subjectname, v_remark, dt_createdon, fk_userid, b_isdelete) 
        VALUES ($1, $2, CURRENT_TIMESTAMP, $3, false) 
        RETURNING pk_subject_m AS id, v_subjectname AS "subjectName"
    `;
    const result = await pool.query(query, [subjectName, remark || null, fkUserId]);
    return result.rows[0];
};

// ======================================================
// UPDATE SUBJECT
// ======================================================
const updateSubject = async (id, subjectData) => {
    const fkUserId = subjectData.fkUserId || 1;
    const { subjectName, remark } = subjectData;

    const query = `
        UPDATE tbl_subject_m 
        SET v_subjectname = $1, 
            v_remark = $2,
            dt_updatedon = CURRENT_TIMESTAMP, 
            fk_userid = $3
        WHERE pk_subject_m = $4 
        RETURNING pk_subject_m AS id, v_subjectname AS "subjectName"
    `;
    const result = await pool.query(query, [subjectName, remark || null, fkUserId, id]);
    return result.rows[0];
};

// ======================================================
// SOFT DELETE SUBJECT
// ======================================================
const deleteSubject = async (id, fkUserId) => {
    const query = `
        UPDATE tbl_subject_m 
        SET 
            b_isdelete = true, 
            dt_updatedon = CURRENT_TIMESTAMP, 
            fk_userid = $2
        WHERE pk_subject_m = $1 
        RETURNING pk_subject_m AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

// ======================================================
// DROPDOWN
// ======================================================
const getSubjectDropdown = async () => {
    const query = `
        SELECT 
            pk_subject_m AS "value", 
            v_subjectname AS "label" 
        FROM tbl_subject_m 
        WHERE b_isdelete = false
        ORDER BY v_subjectname ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

module.exports = {
    getSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    deleteSubject,
    getSubjectDropdown
};
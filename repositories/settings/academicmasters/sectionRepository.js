const pool = require("../../../config/db");

// ======================================================
// GET ALL SECTIONS
// ======================================================
const getSections = async () => {
    const query = `
        SELECT 
            pk_section_m AS id, 
            pk_section_m AS sectionid,
            v_sectionname AS "sectionName"
        FROM tbl_section_m 
        WHERE b_isdelete = false
        ORDER BY pk_section_m DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET SECTION BY ID
// ======================================================
const getSectionById = async (id) => {
    const query = `
        SELECT 
            pk_section_m AS id, 
            v_sectionname AS "sectionName"
        FROM tbl_section_m 
        WHERE pk_section_m = $1 AND b_isdelete = false
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE SECTION
// ======================================================
const createSection = async (sectionData) => {
    const fkUserId = sectionData.fkUserId || 1;
    const { sectionName } = sectionData;

    const query = `
        INSERT INTO tbl_section_m 
        (v_sectionname, dt_createdon, fk_userid, b_isdelete) 
        VALUES ($1, CURRENT_TIMESTAMP, $2, false) 
        RETURNING pk_section_m AS id, v_sectionname AS "sectionName"
    `;
    const result = await pool.query(query, [sectionName, fkUserId]);
    return result.rows[0];
};

// ======================================================
// UPDATE SECTION
// ======================================================
const updateSection = async (id, sectionData) => {
    const fkUserId = sectionData.fkUserId || 1;
    const { sectionName } = sectionData;

    const query = `
        UPDATE tbl_section_m 
        SET v_sectionname = $1, 
            dt_updatedon = CURRENT_TIMESTAMP, 
            fk_userid = $2
        WHERE pk_section_m = $3 
        RETURNING pk_section_m AS id, v_sectionname AS "sectionName"
    `;
    const result = await pool.query(query, [sectionName, fkUserId, id]);
    return result.rows[0];
};

// ======================================================
// SOFT DELETE SECTION
// ======================================================
const deleteSection = async (id, fkUserId) => {
    const query = `
        UPDATE tbl_section_m 
        SET 
            b_isdelete = true, 
            dt_updatedon = CURRENT_TIMESTAMP, 
            fk_userid = $2
        WHERE pk_section_m = $1 
        RETURNING pk_section_m AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

// ======================================================
// DROPDOWN
// ======================================================
const getSectionDropdown = async () => {
    const query = `
        SELECT 
            pk_section_m AS "value", 
            v_sectionname AS "label" 
        FROM tbl_section_m 
        WHERE b_isdelete = false
        ORDER BY v_sectionname ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

module.exports = {
    getSections,
    getSectionById,
    createSection,
    updateSection,
    deleteSection,
    getSectionDropdown
};
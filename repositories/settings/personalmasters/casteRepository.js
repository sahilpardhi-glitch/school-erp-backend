const pool = require("../../../config/db");

// ======================================================
// GET ALL CASTES (With JOIN on Category)
// ======================================================
const getCastes = async () => {
    const query = `
        SELECT 
            c.pk_caste_m AS id, 
            c.v_caste AS "casteName", 
            c.fk_category_m AS "categoryId",
            cat.v_category AS "categoryName", 
            c.v_remark AS "remark",
            c.b_isdelete  AS "status" 
        FROM tbl_caste_m c
        LEFT JOIN tbl_category_m cat ON c.fk_category_m = cat.pk_category_m
        WHERE c.b_isdelete  = false
        ORDER BY c.pk_caste_m DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET CASTE BY ID (With JOIN on Category)
// ======================================================
const getCasteById = async (id) => {
    const query = `
        SELECT 
            c.pk_caste_m AS id, 
            c.v_caste AS "casteName", 
            c.fk_category_m AS "categoryId",
            cat.v_category AS "categoryName",
            c.v_remark AS "remark",
            c.b_isdelete  AS "status" 
        FROM tbl_caste_m c
        LEFT JOIN tbl_category_m cat ON c.fk_category_m = cat.pk_category_m
        WHERE c.pk_caste_m = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE CASTE
// ======================================================
const createCaste = async (casteData) => {
    const fkUserId = casteData.fkUserId ;
    
    // Extracting casteName, categoryId, and remark from frontend payload
    const { casteName, categoryId, remark = null } = casteData; 
    
    const query = `
        INSERT INTO tbl_caste_m 
        (v_caste, fk_category_m, v_remark, b_isdelete , dt_createdon, fk_userid) 
        VALUES ($1, $2, $3, false, CURRENT_TIMESTAMP, $4) 
        RETURNING pk_caste_m AS id, v_caste AS "casteName", fk_category_m AS "categoryId", b_isdelete  AS "status"
    `;
    
    const result = await pool.query(query, [casteName, categoryId, remark, fkUserId]);
    return result.rows[0];
};

// ======================================================
// UPDATE CASTE
// ======================================================
const updateCaste = async (id, casteData) => {
    const fkUserId = casteData.fkUserId;
    
    const { casteName, categoryId, remark = null } = casteData;
    
    const query = `
        UPDATE tbl_caste_m 
        SET v_caste = $1, fk_category_m = $2, v_remark = $3, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $4
        WHERE pk_caste_m = $5 
        RETURNING pk_caste_m AS id, v_caste AS "casteName", fk_category_m AS "categoryId", b_isdelete  AS "status"
    `;
    
    const result = await pool.query(query, [casteName, categoryId, remark, fkUserId, id]);
    return result.rows[0];
};

// ======================================================
// DELETE CASTE (Soft Delete)
// ======================================================
const deleteCaste = async (id, fkUserId) => {
    const query = `
        UPDATE tbl_caste_m 
        SET b_isdelete  = true, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $2
        WHERE pk_caste_m = $1 
        RETURNING pk_caste_m AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

// ======================================================
// DROPDOWN
// ======================================================
const getCasteDropdown = async () => {
    const query = `
        SELECT pk_caste_m AS "value", v_caste AS "label" 
        FROM tbl_caste_m 
        WHERE b_isdelete  = false 
        ORDER BY v_caste ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

module.exports = {
    getCastes,
    getCasteById,
    createCaste,
    updateCaste,
    deleteCaste,
    getCasteDropdown
};
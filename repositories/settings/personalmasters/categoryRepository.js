const pool = require("../../../config/db");

// ======================================================
// GET ALL CATEGORIES
// ======================================================
const getCategories = async () => {
    const query = `
        SELECT 
            pk_category_m AS id, 
            v_category AS "categoryName", 
            v_remark AS "remark",
            b_isdelete  AS "status" 
        FROM tbl_category_m 
        WHERE b_isdelete  = false
        ORDER BY pk_category_m DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET CATEGORY BY ID
// ======================================================
const getCategoryById = async (id) => {
    const query = `
        SELECT 
            pk_category_m AS id, 
            v_category AS "categoryName", 
            v_remark AS "remark",
            b_isdelete  AS "status" 
        FROM tbl_category_m 
        WHERE pk_category_m = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE CATEGORY
// ======================================================
const createCategory = async (categoryData) => {
    const fkUserId = categoryData.fkUserId ;
    const { categoryName, remark = null } = categoryData; 
    
    const query = `
        INSERT INTO tbl_category_m 
        (v_category, v_remark, b_isdelete , dt_createdon, fk_userid) 
        VALUES ($1, $2, false, CURRENT_TIMESTAMP, $3) 
        RETURNING pk_category_m AS id, v_category AS "categoryName", b_isdelete  AS "status"
    `;
    
    const result = await pool.query(query, [categoryName, remark, fkUserId]);
    return result.rows[0];
};

// ======================================================
// UPDATE CATEGORY
// ======================================================
const updateCategory = async (id, categoryData) => {
    const fkUserId = categoryData.fkUserId ;
    const { categoryName, remark = null } = categoryData;
    
    const query = `
        UPDATE tbl_category_m 
        SET v_category = $1, v_remark = $2, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $3
        WHERE pk_category_m = $4 
        RETURNING pk_category_m AS id, v_category AS "categoryName", b_isdelete  AS "status"
    `;
    
    const result = await pool.query(query, [categoryName, remark, fkUserId, id]);
    return result.rows[0];
};

// ======================================================
// DELETE CATEGORY (Soft Delete)
// ======================================================
const deleteCategory = async (id, fkUserId) => {
    const query = `
        UPDATE tbl_category_m 
        SET b_isdelete  = true, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $2
        WHERE pk_category_m = $1 
        RETURNING pk_category_m AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

// ======================================================
// DROPDOWN
// ======================================================
const getCategoryDropdown = async () => {
    const query = `
        SELECT pk_category_m AS "value", v_category AS "label" 
        FROM tbl_category_m 
        WHERE b_isdelete  = false
        ORDER BY v_category ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

module.exports = {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryDropdown
};
const pool = require("../../../config/db"); // Adjust path as needed

// ======================================================
// GET ALL MONTHS
// ======================================================
const getMonths = async () => {
    const query = `
        SELECT 
            pk_month_m AS id, 
            v_monthname AS "monthName", 
            c_status AS "status" 
        FROM tbl_month_m
        WHERE b_isdelete = false
        ORDER BY pk_month_m ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET MONTH BY ID
// ======================================================
const getMonthById = async (id) => {
    const query = `
        SELECT 
            pk_month_m AS id, 
            v_monthname AS "monthName", 
            c_status AS "status" 
        FROM tbl_month_m
        WHERE pk_month_m = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE MONTH
// ======================================================
const createMonth = async (monthData) => {
    const fkUserId = monthData.fkUserId;
    const { monthName } = monthData; 
    
    const query = `
        INSERT INTO tbl_month_m 
        (v_monthname, c_status, b_isdelete, dt_createdon, fk_userid) 
        VALUES ($1, true, false, CURRENT_TIMESTAMP, $2) 
        RETURNING pk_month_m AS id, v_monthname AS "monthName", c_status AS "status"
    `;
    
    const result = await pool.query(query, [monthName, fkUserId]);
    return result.rows[0];
};

// ======================================================
// UPDATE MONTH
// ======================================================
const updateMonth = async (id, monthData) => {
    const fkUserId = monthData.fkUserId;
    const { monthName } = monthData;
    
    const query = `
        UPDATE tbl_month_m 
        SET v_monthname = $1, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $2
        WHERE pk_month_m = $3 
        RETURNING pk_month_m AS id, v_monthname AS "monthName", c_status AS "status"
    `;
    
    const result = await pool.query(query, [monthName, fkUserId, id]);
    return result.rows[0];
};

// ======================================================
// DELETE MONTH (Soft Delete)
// ======================================================
const deleteMonth = async (id, fkUserId) => {
    const query = `
        UPDATE tbl_month_m 
        SET b_isdelete = true, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $2
        WHERE pk_month_m = $1 
        RETURNING pk_month_m AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

// ======================================================
// DROPDOWN
// ======================================================
const getMonthDropdown = async () => {
    const query = `
        SELECT pk_month_m AS "value", v_monthname AS "label" 
        FROM tbl_month_m 
        WHERE b_isdelete = false AND c_status = true
        ORDER BY pk_month_m ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

module.exports = {
    getMonths,
    getMonthById,
    createMonth,
    updateMonth,
    deleteMonth,
    getMonthDropdown
};
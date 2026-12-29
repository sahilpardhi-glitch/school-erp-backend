const pool = require("../../config/db");

// ======================================================
// GET ALL BRANCHES (With School Name)
// ======================================================
const getBranches = async () => {
    const query = `
        SELECT 
            b.pk_branch_m AS id,
            b.v_branchname AS "branchName",
            b.c_status AS status,
            b.fk_schoolid AS "schoolId",
            s.v_name AS "schoolName" 
        FROM tbl_branch_m b
        LEFT JOIN tbl_setting s ON b.fk_schoolid = s.pk_settingid
        WHERE b.b_isdelete = false 
        ORDER BY b.pk_branch_m DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET BRANCH BY ID
// ======================================================
const getBranchById = async (id) => {
    const query = `
        SELECT 
            b.pk_branch_m AS id,
            b.v_branchname AS "branchName",
            b.c_status AS status,
            b.fk_schoolid AS "schoolId",
            s.v_name AS "schoolName" 
        FROM tbl_branch_m b
        LEFT JOIN tbl_setting s ON b.fk_schoolid = s.pk_settingid
        WHERE b.pk_branch_m = $1 AND b.b_isdelete = false
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE BRANCH
// ======================================================
const createBranch = async (branchData) => {
    if (!branchData.fkUserId) {
        throw new Error("User ID is required to create a branch.");
    }

    const { branchName, status, fkUserId, schoolId } = branchData;

    const query = `
        INSERT INTO tbl_branch_m 
        (v_branchname, c_status, b_isdelete, dt_createdon, fk_userid, fk_schoolid) 
        VALUES ($1, $2, false, CURRENT_TIMESTAMP, $3, $4) 
        RETURNING pk_branch_m AS id, v_branchname AS "branchName", c_status AS "status"
    `;
    const result = await pool.query(query, [branchName, status, fkUserId, schoolId || null]);
    return result.rows[0];
};

// ======================================================
// UPDATE BRANCH
// ======================================================
const updateBranch = async (id, branchData) => {
    if (!branchData.fkUserId) {
        throw new Error("User ID is required to update a branch.");
    }

    const { branchName, status, fkUserId, schoolId } = branchData;

    const query = `
        UPDATE tbl_branch_m 
        SET v_branchname = $1, c_status = $2, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $3, fk_schoolid = $4
        WHERE pk_branch_m = $5 
        RETURNING pk_branch_m AS id, v_branchname AS "branchName", c_status AS "status"
    `;
    const result = await pool.query(query, [branchName, status, fkUserId, schoolId || null, id]);
    return result.rows[0];
};

// ======================================================
// SOFT DELETE BRANCH
// ======================================================
const deleteBranch = async (id, fkUserId) => {
    if (!fkUserId) {
        throw new Error("User ID is required to delete a branch.");
    }

    const query = `
        UPDATE tbl_branch_m 
        SET 
            b_isdelete = true, 
            dt_updatedon = CURRENT_TIMESTAMP, 
            fk_userid = $2
        WHERE pk_branch_m = $1 
        RETURNING pk_branch_m AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

// ======================================================
// DROPDOWN
// ======================================================
const getBranchDropdown = async () => {
    const query = `
        SELECT 
            pk_branch_m AS "value", 
            v_branchname AS "label" 
        FROM tbl_branch_m 
        WHERE b_isdelete = false 
          AND c_status = true
        ORDER BY v_branchname ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

module.exports = {
    getBranches,
    getBranchById,
    createBranch,
    updateBranch,
    deleteBranch,
    getBranchDropdown
};
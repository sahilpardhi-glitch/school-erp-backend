const pool = require("../../../config/db");

// ======================================================
// GET ALL RELIGIONS (Updated with JOIN & Status Fix)
// ======================================================
const getReligions = async () => {
    const query = `
        SELECT 
            r.pk_religion_m AS id, 
            r.v_religion AS "religionName", 
            r.fk_nationality_m AS "nationalityId",
            n.v_nationality AS "nationalityName", 
            r.v_remark AS "remark",
            r.c_status AS "status"  -- FIX: b_isdelete ki jagah c_status bhejenge
        FROM tbl_religion_m r
        LEFT JOIN tbl_nationality_m n ON r.fk_nationality_m = n.pk_nationality_m
        WHERE (r.b_isdelete IS NULL OR r.b_isdelete = false)
        ORDER BY r.pk_religion_m DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET RELIGION BY ID
// ======================================================
const getReligionById = async (id) => {
    const query = `
        SELECT 
            r.pk_religion_m AS id, 
            r.v_religion AS "religionName", 
            r.fk_nationality_m AS "nationalityId",
            n.v_nationality AS "nationalityName",
            r.v_remark AS "remark",
            r.c_status AS "status" -- FIX: Status mapping theek ki
        FROM tbl_religion_m r
        LEFT JOIN tbl_nationality_m n ON r.fk_nationality_m = n.pk_nationality_m
        WHERE r.pk_religion_m = $1 AND (r.b_isdelete IS NULL OR r.b_isdelete = false)
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE RELIGION
// ======================================================
const createReligion = async (religionData) => {
    const fkUserId = religionData.fkUserId;

    // FIX: Frontend se 'status' nikal kar c_status mein save karenge
    const { religionName, nationalityId, remark = null, status = true } = religionData;

    const query = `
        INSERT INTO tbl_religion_m 
        (v_religion, fk_nationality_m, v_remark, c_status, b_isdelete, dt_createdon, fk_userid) 
        VALUES ($1, $2, $3, $4, false, CURRENT_TIMESTAMP, $5) 
        RETURNING pk_religion_m AS id, v_religion AS "religionName", fk_nationality_m AS "nationalityId", c_status AS "status"
    `;

    const result = await pool.query(query, [religionName, nationalityId, remark, status, fkUserId]);
    return result.rows[0];
};

// ======================================================
// UPDATE RELIGION
// ======================================================
const updateReligion = async (id, religionData) => {
    const fkUserId = religionData.fkUserId;

    // FIX: Status update karna zaroori hai
    const { religionName, nationalityId, remark = null, status } = religionData;

    const query = `
        UPDATE tbl_religion_m 
        SET v_religion = $1, fk_nationality_m = $2, v_remark = $3, c_status = $4, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $5
        WHERE pk_religion_m = $6 
        RETURNING pk_religion_m AS id, v_religion AS "religionName", fk_nationality_m AS "nationalityId", c_status AS "status"
    `;

    const result = await pool.query(query, [religionName, nationalityId, remark, status, fkUserId, id]);
    return result.rows[0];
};

// ======================================================
// DELETE RELIGION (Soft Delete)
// ======================================================
const deleteReligion = async (id, fkUserId) => {
    const query = `
        UPDATE tbl_religion_m 
        SET b_isdelete = true, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $2
        WHERE pk_religion_m = $1 
        RETURNING pk_religion_m AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

// ======================================================
// DROPDOWN
// ======================================================
const getReligionDropdown = async () => {
    const query = `
        SELECT pk_religion_m AS "value", v_religion AS "label" 
        FROM tbl_religion_m 
        WHERE (b_isdelete IS NULL OR b_isdelete = false) AND (c_status IS NULL OR c_status = true)
        ORDER BY v_religion ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

module.exports = {
    getReligions,
    getReligionById,
    createReligion,
    updateReligion,
    deleteReligion,
    getReligionDropdown
};
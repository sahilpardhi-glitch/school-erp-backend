const pool = require("../../../config/db");

// ======================================================
// GET ALL NATIONALITIES
// ======================================================
const getNationalities = async () => {
    const query = `
        SELECT 
            pk_nationality_m AS id, 
            v_nationality AS "nationalityName", 
            v_remark AS "remark",
            b_isdelete  AS "status" 
        FROM tbl_nationality_m 
        WHERE b_isdelete  = false
        ORDER BY pk_nationality_m DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET NATIONALITY BY ID
// ======================================================
const getNationalityById = async (id) => {
    const query = `
        SELECT 
            pk_nationality_m AS id, 
            v_nationality AS "nationalityName", 
             v_remark AS "remark",
            b_isdelete  AS "status" 
        FROM tbl_nationality_m 
        WHERE pk_nationality_m = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE NATIONALITY
// ======================================================
const createNationality = async (nationalityData) => {
    const fkUserId = nationalityData.fkUserId;

    // FIX: We added 'remark' here so it is defined!
    const { nationalityName, remark = null } = nationalityData;

    const query = `
        INSERT INTO tbl_nationality_m 
        (v_nationality, v_remark, b_isdelete , dt_createdon, fk_userid) 
        VALUES ($1, $2, false, CURRENT_TIMESTAMP, $3) 
        RETURNING pk_nationality_m AS id, v_nationality AS "nationalityName", b_isdelete  AS "status"
    `;

    // FIX: Make sure the variables match the $1, $2, $3 order
    const result = await pool.query(query, [nationalityName, remark, fkUserId]);
    return result.rows[0];
};

// ======================================================
// UPDATE NATIONALITY
// ======================================================
const updateNationality = async (id, nationalityData) => {
    const fkUserId = nationalityData.fkUserId;

    // FIX: We added 'remark' here too!
    const { nationalityName, remark = null } = nationalityData;

    const query = `
        UPDATE tbl_nationality_m 
        SET v_nationality = $1, v_remark = $2, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $3
        WHERE pk_nationality_m = $4 
        RETURNING pk_nationality_m AS id, v_nationality AS "nationalityName", b_isdelete  AS "status"
    `;

    // FIX: Make sure the variables match the $1, $2, $3, $4 order
    const result = await pool.query(query, [nationalityName, remark, fkUserId, id]);
    return result.rows[0];
};
// ======================================================
// DELETE NATIONALITY (Soft Delete)
// ======================================================
const deleteNationality = async (id, fkUserId) => {
    const query = `
        UPDATE tbl_nationality_m 
        SET b_isdelete  = true, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $2
        WHERE pk_nationality_m = $1 
        RETURNING pk_nationality_m AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

// ======================================================
// DROPDOWN
// ======================================================
const getNationalityDropdown = async () => {
    const query = `
        SELECT pk_nationality_m AS "value", v_nationality AS "label" 
        FROM tbl_nationality_m 
        WHERE b_isdelete  = false 
        ORDER BY v_nationality ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

module.exports = {
    getNationalities,
    getNationalityById,
    createNationality,
    updateNationality,
    deleteNationality,
    getNationalityDropdown
};
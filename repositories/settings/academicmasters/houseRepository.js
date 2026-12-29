const pool = require("../../../config/db");

// ======================================================
// GET ALL HOUSES
// ======================================================
const getHouses = async () => {
    const query = `
        SELECT 
            pk_house_m AS id, 
            v_house AS "houseName", 
            b_isdelete AS "status" 
        FROM tbl_house_m 
        WHERE b_isdelete = false
        ORDER BY pk_house_m DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET HOUSE BY ID
// ======================================================
const getHouseById = async (id) => {
    const query = `
        SELECT 
            pk_house_m AS id, 
            v_house AS "houseName", 
            b_isdelete AS "status" 
        FROM tbl_house_m 
        WHERE pk_house_m = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE HOUSE
// ======================================================
// ======================================================
// CREATE HOUSE
// ======================================================
const createHouse = async (houseData) => {
    const fkUserId = houseData.fkUserId || 1;
    const { houseName } = houseData;

    // FIX: B'0' ki jagah seedha 'false' likha hai
    const query = `
        INSERT INTO tbl_house_m 
        (v_house, b_isdelete, dt_createdon, fk_userid) 
        VALUES ($1, false, CURRENT_TIMESTAMP, $2) 
        RETURNING pk_house_m AS id, v_house AS "houseName", b_isdelete AS "status"
    `;

    const result = await pool.query(query, [houseName, fkUserId]);
    return result.rows[0];
};

// ======================================================
// UPDATE HOUSE
// ======================================================
const updateHouse = async (id, houseData) => {
    const fkUserId = houseData.fkUserId || 1;
    const { houseName } = houseData;
    const query = `
        UPDATE tbl_house_m 
        SET v_house = $1, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $2
        WHERE pk_house_m = $3 
        RETURNING pk_house_m AS id, v_house AS "houseName", b_isdelete AS "status"
    `;
    const result = await pool.query(query, [houseName, fkUserId, id]);
    return result.rows[0];
};

// ======================================================
// DELETE HOUSE (Soft Delete)
// ======================================================
const deleteHouse = async (id, fkUserId) => {
    const query = `
        UPDATE tbl_house_m 
        SET b_isdelete = true, dt_updatedon = CURRENT_TIMESTAMP, fk_userid = $2
        WHERE pk_house_m = $1 
        RETURNING pk_house_m AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

// ======================================================
// DROPDOWN
// ======================================================
const getHouseDropdown = async () => {
    const query = `
        SELECT pk_house_m AS "value", v_house AS "label" 
        FROM tbl_house_m 
        WHERE b_isdelete = false 
        ORDER BY v_house ASC
    `;
    const result = await pool.query(query);
    return result.rows;
};

module.exports = {
    getHouses,
    getHouseById,
    createHouse,
    updateHouse,
    deleteHouse,
    getHouseDropdown
};
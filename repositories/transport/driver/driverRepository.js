const pool = require("../../../config/db"); // Adjust path as needed

// ======================================================
// GET ALL DRIVERS
// ======================================================
const getDrivers = async () => {
    const query = `
        SELECT 
            Pk_Driver_M AS id, 
            V_Name AS "fullName", 
            V_Address AS address, 
            Dt_DOB AS dob,
            N_Age AS age,
            V_LicenseNo AS "licenseNo",
            Dt_LicExpDate AS "licenseExpiry",
            v_deviceid AS "mobileNo",
            C_Status AS "status" 
        FROM Tbl_VehicleDriverReg_M
        WHERE b_isdelete = false
        ORDER BY Pk_Driver_M DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET DRIVER BY ID
// ======================================================
const getDriverById = async (id) => {
    const query = `
        SELECT 
            Pk_Driver_M AS id, 
            V_Name AS "fullName", 
            V_Address AS address, 
            Dt_DOB AS dob,
            N_Age AS age,
            V_LicenseNo AS "licenseNo",
            Dt_LicExpDate AS "licenseExpiry",
            v_deviceid AS "mobileNo",
            C_Status AS "status" 
        FROM Tbl_VehicleDriverReg_M
        WHERE Pk_Driver_M = $1 AND b_isdelete = false
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE DRIVER
// ======================================================
const createDriver = async (driverData) => {
    const { fullName, address, dob, age, licenseNo, licenseExpiry, mobileNo, fkUserId } = driverData; 
    
    const query = `
        INSERT INTO Tbl_VehicleDriverReg_M 
        (V_Name, V_Address, Dt_DOB, N_Age, V_LicenseNo, Dt_LicExpDate, v_deviceid, C_Status, b_isdelete, Dt_CreatedOn, Fk_UserId) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, true, false, CURRENT_TIMESTAMP, $8) 
        RETURNING Pk_Driver_M AS id, V_Name AS "fullName"
    `;
    
    const values = [fullName, address, dob, age, licenseNo, licenseExpiry, mobileNo, fkUserId];
    const result = await pool.query(query, values);
    return result.rows[0];
};

// ======================================================
// UPDATE DRIVER
// ======================================================
const updateDriver = async (id, driverData) => {
    const { fullName, address, dob, age, licenseNo, licenseExpiry, mobileNo, fkUserId } = driverData;
    
    const query = `
        UPDATE Tbl_VehicleDriverReg_M 
        SET 
            V_Name = $1, 
            V_Address = $2, 
            Dt_DOB = $3, 
            N_Age = $4,
            V_LicenseNo = $5,
            Dt_LicExpDate = $6,
            v_deviceid = $7,
            Dt_UpdatedOn = CURRENT_TIMESTAMP, 
            Fk_UserId = $8
        WHERE Pk_Driver_M = $9 
        RETURNING Pk_Driver_M AS id, V_Name AS "fullName"
    `;
    
    const values = [fullName, address, dob, age, licenseNo, licenseExpiry, mobileNo, fkUserId, id];
    const result = await pool.query(query, values);
    return result.rows[0];
};

// ======================================================
// DELETE DRIVER (Soft Delete)
// ======================================================
const deleteDriver = async (id, fkUserId) => {
    const query = `
        UPDATE Tbl_VehicleDriverReg_M 
        SET b_isdelete = true, Dt_UpdatedOn = CURRENT_TIMESTAMP, Fk_UserId = $2
        WHERE Pk_Driver_M = $1 
        RETURNING Pk_Driver_M AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

module.exports = {
    getDrivers,
    getDriverById,
    createDriver,
    updateDriver,
    deleteDriver
};
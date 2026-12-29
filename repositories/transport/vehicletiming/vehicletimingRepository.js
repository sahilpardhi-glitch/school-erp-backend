const pool = require("../../../config/db"); // Adjust path as needed

// ======================================================
// GET ALL VEHICLE TIMINGS
// ======================================================
const getVehicleTimings = async () => {
    const query = `
        SELECT 
            t.Pk_Timing AS id, 
            t.Fk_Vehicle AS "vehicleId", 
            v.V_Code AS "vehicleCode",   -- Text name for the React Table
            t.Fk_Driver AS "driverId", 
            d.V_Name AS "driverName",    -- Text name for the React Table
            t.V_StartTime AS "startTime", 
            t.V_EndTime AS "endTime",
            t.C_Status AS "status" 
        FROM Tbl_VehicleTiming t
        LEFT JOIN Tbl_Vehicle_M v ON t.Fk_Vehicle = v.Pk_Vehicle_M
        LEFT JOIN Tbl_VehicleDriverReg_M d ON t.Fk_Driver = d.Pk_Driver_M
        WHERE t.b_isdelete = false
        ORDER BY t.Pk_Timing DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET VEHICLE TIMING BY ID
// ======================================================
const getVehicleTimingById = async (id) => {
    const query = `
        SELECT 
            Pk_Timing AS id, 
            Fk_Vehicle AS "vehicleId", 
            Fk_Driver AS "driverId",
            V_StartTime AS "startTime",
            V_EndTime AS "endTime",
            C_Status AS "status" 
        FROM Tbl_VehicleTiming
        WHERE Pk_Timing = $1 AND b_isdelete = false
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE VEHICLE TIMING
// ======================================================
const createVehicleTiming = async (timingData) => {
    const { vehicleId, driverId, startTime, endTime, fkUserId } = timingData; 
    
    const query = `
        INSERT INTO Tbl_VehicleTiming 
        (Fk_Vehicle, Fk_Driver, V_StartTime, V_EndTime, C_Status, b_isdelete, Dt_CreatedOn, Fk_UserId) 
        VALUES ($1, $2, $3, $4, true, false, CURRENT_TIMESTAMP, $5) 
        RETURNING Pk_Timing AS id
    `;
    
    const values = [vehicleId, driverId, startTime, endTime, fkUserId];
    const result = await pool.query(query, values);
    return result.rows[0];
};

// ======================================================
// UPDATE VEHICLE TIMING
// ======================================================
const updateVehicleTiming = async (id, timingData) => {
    const { vehicleId, driverId, startTime, endTime, fkUserId } = timingData;
    
    const query = `
        UPDATE Tbl_VehicleTiming 
        SET 
            Fk_Vehicle = $1, 
            Fk_Driver = $2, 
            V_StartTime = $3, 
            V_EndTime = $4, 
            Dt_UpdatedOn = CURRENT_TIMESTAMP, 
            Fk_UserId = $5
        WHERE Pk_Timing = $6 
        RETURNING Pk_Timing AS id
    `;
    
    const values = [vehicleId, driverId, startTime, endTime, fkUserId, id];
    const result = await pool.query(query, values);
    return result.rows[0];
};

// ======================================================
// DELETE VEHICLE TIMING (Soft Delete)
// ======================================================
const deleteVehicleTiming = async (id, fkUserId) => {
    const query = `
        UPDATE Tbl_VehicleTiming 
        SET b_isdelete = true, Dt_UpdatedOn = CURRENT_TIMESTAMP, Fk_UserId = $2
        WHERE Pk_Timing = $1 
        RETURNING Pk_Timing AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

module.exports = {
    getVehicleTimings,
    getVehicleTimingById,
    createVehicleTiming,
    updateVehicleTiming,
    deleteVehicleTiming
};
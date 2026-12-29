const pool = require("../../../config/db");


// ======================================================
// GET ALL DROPDOWNS (Countries, States, Cities, Types)
// ======================================================
const getVehicleDropdowns = async () => {
    const [countries, states, cities, vehicleTypes] = await Promise.all([
        pool.query(`SELECT pk_country_m AS id, v_country AS name FROM tbl_country_m WHERE b_isdelete = false ORDER BY v_country ASC`),

        // 👉 ADDED: Fk_Country AS "countryId" so React knows which country this state belongs to
        pool.query(`SELECT pk_state_m AS id, v_state AS name, fk_country_m AS "countryId" FROM tbl_state_m WHERE b_isdelete = false ORDER BY v_state ASC`),

        // 👉 ADDED: Fk_State AS "stateId" so React knows which state this city belongs to
        pool.query(`SELECT pk_city_m AS id, v_city AS name, fk_state_m AS "stateId" FROM tbl_city_m WHERE b_isdelete = false ORDER BY v_city ASC`),
    ]);

    return {
        countries: countries.rows,
        states: states.rows,
        cities: cities.rows,
        // 👉 Hardcoded Vehicle Types (No database table required!)
        vehicleTypes: [
            { id: 1, name: "Contract" },
            { id: 2, name: "Ownership" }
        ]
    };
};
// ======================================================
// CREATE VEHICLE
// ======================================================
const createVehicle = async (vehicleData) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        // Helper to prevent sending empty strings to numeric/date columns
        const parseNull = (val) => (val === "" || val === undefined || val === "---Please Select---" || val === "---Select---") ? null : val;

        const insertQuery = `
            INSERT INTO Tbl_Vehicle_M
            (
                V_VehicleNo, N_Seats, V_Code, N_MaxAllowed, 
                v_deviceid, v_user, v_pass, 
                Fk_Country, Fk_State, Fk_City, N_Phone, 
                V_VehicleType, V_Insurance, Dt_InsuranceDate, 
                V_RcBookNo, V_Address, N_Tax, Fk_UserId, 
                C_Status, b_isdelete, Dt_CreatedOn
            )
            VALUES
            (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 
                $11, $12, $13, $14, $15, $16, $17, $18, 
                TRUE, FALSE, CURRENT_TIMESTAMP
            )
            RETURNING Pk_Vehicle_M AS id
        `;

        const values = [
            parseNull(vehicleData.vehicleNo), parseNull(vehicleData.noOfSeats),
            parseNull(vehicleData.code), parseNull(vehicleData.maxAllowed),
            parseNull(vehicleData.deviceId), parseNull(vehicleData.username),
            parseNull(vehicleData.password), parseNull(vehicleData.country),
            parseNull(vehicleData.state), parseNull(vehicleData.city),
            parseNull(vehicleData.phone), parseNull(vehicleData.vehicleType),
            parseNull(vehicleData.insuranceNo), parseNull(vehicleData.insuranceDate),
            parseNull(vehicleData.rcBookNo), parseNull(vehicleData.address),
            parseNull(vehicleData.tax), parseNull(vehicleData.fkUserId)
        ];

        const result = await client.query(insertQuery, values);
        await client.query("COMMIT");

        return result.rows[0];
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

// ======================================================
// GET ALL VEHICLES
// ======================================================
const getVehicles = async () => {
    const query = `
        SELECT 
            v.Pk_Vehicle_M AS id, 
            v.V_VehicleNo AS "vehicleNo", 
            v.V_Code AS code, 
            v.v_deviceid AS "deviceId", 
            v.v_user AS username, 
            v.v_pass AS password, 
            c.v_city AS city, 
            
            -- 👉 Replaces the LEFT JOIN with a simple evaluation
            CASE 
                WHEN v.V_VehicleType = 1 THEN 'Contract'
                WHEN v.V_VehicleType = 2 THEN 'Ownership'
                ELSE '-'
            END AS "vehicleType", 
            
            v.N_Phone AS phone, 
            v.N_Seats AS "noOfSeats", 
            v.N_MaxAllowed AS "maxAllowed"
        FROM Tbl_Vehicle_M v
        LEFT JOIN tbl_city_m c ON v.Fk_City = c.pk_city_m
        WHERE v.b_isdelete = false
        ORDER BY v.Pk_Vehicle_M DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET VEHICLE BY ID (For Edit)
// ======================================================
const getVehicleById = async (id) => {
    const query = `
        SELECT 
            Pk_Vehicle_M AS id,
            V_VehicleNo AS "vehicleNo",
            N_Seats AS "noOfSeats",
            V_Code AS code,
            N_MaxAllowed AS "maxAllowed",
            v_deviceid AS "deviceId",
            v_user AS username,
            v_pass AS password,
            Fk_Country AS country,
            Fk_State AS state,
            Fk_City AS city,
            N_Phone AS phone,
            V_VehicleType AS "vehicleType",
            V_Insurance AS "insuranceNo",
            Dt_InsuranceDate AS "insuranceDate",
            V_RcBookNo AS "rcBookNo",
            V_Address AS address,
            N_Tax AS tax
        FROM Tbl_Vehicle_M 
        WHERE Pk_Vehicle_M = $1 AND b_isdelete = false
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// UPDATE VEHICLE
// ======================================================
const updateVehicle = async (id, vehicleData) => {
    const parseNull = (val) => (val === "" || val === "null" || val === undefined || val === "---Please Select---" || val === "---Select---") ? null : val;

    const query = `
        UPDATE Tbl_Vehicle_M
        SET 
            V_VehicleNo = $2, N_Seats = $3, V_Code = $4, N_MaxAllowed = $5, 
            v_deviceid = $6, v_user = $7, v_pass = $8, 
            Fk_Country = $9, Fk_State = $10, Fk_City = $11, N_Phone = $12, 
            V_VehicleType = $13, V_Insurance = $14, Dt_InsuranceDate = $15, 
            V_RcBookNo = $16, V_Address = $17, N_Tax = $18, Fk_UserId = $19,
            Dt_UpdatedOn = CURRENT_TIMESTAMP
        WHERE Pk_Vehicle_M = $1
        RETURNING Pk_Vehicle_M AS id
    `;

    const values = [
        id,
        parseNull(vehicleData.vehicleNo), parseNull(vehicleData.noOfSeats),
        parseNull(vehicleData.code), parseNull(vehicleData.maxAllowed),
        parseNull(vehicleData.deviceId), parseNull(vehicleData.username),
        parseNull(vehicleData.password), parseNull(vehicleData.country),
        parseNull(vehicleData.state), parseNull(vehicleData.city),
        parseNull(vehicleData.phone), parseNull(vehicleData.vehicleType),
        parseNull(vehicleData.insuranceNo), parseNull(vehicleData.insuranceDate),
        parseNull(vehicleData.rcBookNo), parseNull(vehicleData.address),
        parseNull(vehicleData.tax), parseNull(vehicleData.fkUserId)
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};

// ======================================================
// DELETE VEHICLE (Soft Delete)
// ======================================================
const deleteVehicle = async (id, fkUserId) => {
    const query = `
        UPDATE Tbl_Vehicle_M 
        SET b_isdelete = true, Fk_UserId = $2, Dt_UpdatedOn = CURRENT_TIMESTAMP
        WHERE Pk_Vehicle_M = $1 
        RETURNING Pk_Vehicle_M AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

module.exports = {
    getVehicleDropdowns,
    createVehicle,
    getVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle
};
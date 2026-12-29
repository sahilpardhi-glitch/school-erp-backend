const pool = require("../../../config/db"); // Adjust path as needed

// ======================================================
// GET ALL DESTINATIONS
// ======================================================
const getDestinations = async () => {
    const query = `
        SELECT 
            d.Pk_Destination AS id, 
            d.Fk_Route AS "routeId", 
            r.V_RouteName AS "routeName",  -- Grabs the text name for the React Table
            d.V_Destination AS "destinationName", 
            d.N_Cost AS cost,
            d.C_Status AS "status" 
        FROM Tbl_VehicleDestination d
        LEFT JOIN Tbl_VehicleRoute r ON d.Fk_Route = r.PK_Route
        WHERE d.b_isdelete = false
        ORDER BY d.Pk_Destination DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET DESTINATION BY ID
// ======================================================
const getDestinationById = async (id) => {
    const query = `
        SELECT 
            Pk_Destination AS id, 
            Fk_Route AS "routeId", 
            V_Destination AS "destinationName",
            N_Cost AS cost,
            C_Status AS "status" 
        FROM Tbl_VehicleDestination
        WHERE Pk_Destination = $1 AND b_isdelete = false
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE DESTINATION
// ======================================================
const createDestination = async (destinationData) => {
    const { routeId, destinationName, cost, fkUserId } = destinationData; 
    
    const query = `
        INSERT INTO Tbl_VehicleDestination 
        (Fk_Route, V_Destination, N_Cost, C_Status, b_isdelete, Dt_CreatedOn, Fk_UserId) 
        VALUES ($1, $2, $3, true, false, CURRENT_TIMESTAMP, $4) 
        RETURNING Pk_Destination AS id, V_Destination AS "destinationName"
    `;
    
    const values = [routeId, destinationName, cost, fkUserId];
    const result = await pool.query(query, values);
    return result.rows[0];
};

// ======================================================
// UPDATE DESTINATION
// ======================================================
const updateDestination = async (id, destinationData) => {
    const { routeId, destinationName, cost, fkUserId } = destinationData;
    
    const query = `
        UPDATE Tbl_VehicleDestination 
        SET 
            Fk_Route = $1, 
            V_Destination = $2, 
            N_Cost = $3, 
            Dt_UpdatedOn = CURRENT_TIMESTAMP, 
            Fk_UserId = $4
        WHERE Pk_Destination = $5 
        RETURNING Pk_Destination AS id, V_Destination AS "destinationName"
    `;
    
    const values = [routeId, destinationName, cost, fkUserId, id];
    const result = await pool.query(query, values);
    return result.rows[0];
};

// ======================================================
// DELETE DESTINATION (Soft Delete)
// ======================================================
const deleteDestination = async (id, fkUserId) => {
    const query = `
        UPDATE Tbl_VehicleDestination 
        SET b_isdelete = true, Dt_UpdatedOn = CURRENT_TIMESTAMP, Fk_UserId = $2
        WHERE Pk_Destination = $1 
        RETURNING Pk_Destination AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

module.exports = {
    getDestinations,
    getDestinationById,
    createDestination,
    updateDestination,
    deleteDestination
};
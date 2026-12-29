const pool = require("../../../config/db"); // Adjust path as needed

// ======================================================
// GET ROUTE DROPDOWNS (Vehicle Codes)
// ======================================================
const getRouteDropdowns = async () => {
    // Fetches the vehicle ID and Code from the Vehicle table
    const query = `SELECT Pk_Vehicle_M AS id, V_Code AS code 
    FROM Tbl_Vehicle_M WHERE b_isdelete = false`;
    const result = await pool.query(query);

    return {
        vehicles: result.rows
    };
};
// ======================================================
// GET ALL ROUTES
// ======================================================
const getRoutes = async () => {
    const query = `
        SELECT 
            r.PK_Route AS id, 
            r.V_RouteName AS "routeName", 
            r.V_RouteDestination AS "routeDestination", 
            r.N_Stops AS "noOfStops",
            r.FK_Vehicle AS "vehicleCode",
            v.V_Code AS "vehicleCodeName",  -- Grabs the text name for the React Table
            r.C_Status AS "status" 
        FROM Tbl_VehicleRoute r
        LEFT JOIN Tbl_Vehicle_M v ON r.FK_Vehicle = v.Pk_Vehicle_M
        WHERE r.b_isdelete = false
        ORDER BY r.PK_Route DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// GET ROUTE BY ID
// ======================================================
const getRouteById = async (id) => {
    const query = `
        SELECT 
            PK_Route AS id, 
            V_RouteName AS "routeName", 
            V_RouteDestination AS "routeDestination",
            N_Stops AS "noOfStops",
            FK_Vehicle AS "vehicleCode",
            C_Status AS "status" 
        FROM Tbl_VehicleRoute
        WHERE PK_Route = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// ======================================================
// CREATE ROUTE
// ======================================================
const createRoute = async (routeData) => {
    const { routeName, routeDestination, noOfStops, vehicleCode, fkUserId } = routeData;

    const query = `
        INSERT INTO Tbl_VehicleRoute 
        (V_RouteName, V_RouteDestination, N_Stops, FK_Vehicle, C_Status, b_isdelete, Dt_CreatedOn, Fk_UserId) 
        VALUES ($1, $2, $3, $4, true, false, CURRENT_TIMESTAMP, $5) 
        RETURNING PK_Route AS id, V_RouteName AS "routeName"
    `;

    const values = [routeName, routeDestination, noOfStops, vehicleCode, fkUserId];
    const result = await pool.query(query, values);
    return result.rows[0];
};

// ======================================================
// UPDATE ROUTE
// ======================================================
const updateRoute = async (id, routeData) => {
    const { routeName, routeDestination, noOfStops, vehicleCode, fkUserId } = routeData;

    const query = `
        UPDATE Tbl_VehicleRoute 
        SET 
            V_RouteName = $1, 
            V_RouteDestination = $2, 
            N_Stops = $3, 
            FK_Vehicle = $4, 
            Dt_UpdatedOn = CURRENT_TIMESTAMP, 
            Fk_UserId = $5
        WHERE PK_Route = $6 
        RETURNING PK_Route AS id, V_RouteName AS "routeName"
    `;

    const values = [routeName, routeDestination, noOfStops, vehicleCode, fkUserId, id];
    const result = await pool.query(query, values);
    return result.rows[0];
};

// ======================================================
// DELETE ROUTE (Soft Delete)
// ======================================================
const deleteRoute = async (id, fkUserId) => {
    const query = `
        UPDATE Tbl_VehicleRoute 
        SET b_isdelete = true, Dt_UpdatedOn = CURRENT_TIMESTAMP, Fk_UserId = $2
        WHERE PK_Route = $1 
        RETURNING PK_Route AS id
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};

const getRouteDropdown = async () => {
    // Fetches the vehicle ID and Code from the Vehicle table
    const query = `SELECT pk_route AS routeId, v_routename AS rname FROM tbl_vehicleroute WHERE b_isdelete = false`;
    const result = await pool.query(query);

    return {
        routes: result.rows
    };
};

module.exports = {
    getRouteDropdowns,// <-- Add this
    getRoutes,
    getRouteById,
    createRoute,
    updateRoute,
    deleteRoute,
    getRouteDropdown

};
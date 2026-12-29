const pool = require("../../../config/db");


// ======================================================
// 1. GET ALL STATES
// ======================================================

// const getStates = async () => {

//     const query = `
//         SELECT
//             stat.pk_state_m AS stateid,
//             stat.v_state AS statename,
//             stat.fk_country_m AS countryid,
//             country.v_country AS countryname

//         FROM tbl_state_m stat

//         INNER JOIN tbl_country_m country
//             ON country.pk_country_m = stat.fk_country_m

//         WHERE
//             stat.c_status = TRUE
//             OR stat.c_status IS NULL

//         ORDER BY
//             country.v_country,
//             stat.v_state
//     `;

//     const result = await pool.query(query);

//     return result.rows;
// };
const getStates = async () => {
    const query = `
        SELECT
            stat.pk_state_m AS stateid,
            stat.v_state AS statename,
            stat.fk_country_m AS countryid,
            country.v_country AS countryname
        FROM tbl_state_m stat
        INNER JOIN tbl_country_m country
            ON country.pk_country_m = stat.fk_country_m
        WHERE
            (stat.c_status = TRUE OR stat.c_status IS NULL)
            AND (stat.b_isdelete = FALSE OR stat.b_isdelete IS NULL)
            AND (country.b_isdelete = FALSE OR country.b_isdelete IS NULL)
        ORDER BY
            country.v_country,
            stat.v_state
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// 2. GET STATE BY ID
// ======================================================

// const getStateById = async (stateId) => {

//     const query = `
//         SELECT
//             stat.pk_state_m AS stateid,
//             stat.v_state AS statename,
//             stat.fk_country_m AS countryid

//         FROM tbl_state_m stat

//         WHERE
//             stat.pk_state_m = $1
//     `;

//     const result = await pool.query(
//         query,
//         [stateId]
//     );

//     return result.rows;
// };
const getStateById = async (stateId) => {
    const query = `
        SELECT
            stat.pk_state_m AS stateid,
            stat.v_state AS statename,
            stat.fk_country_m AS countryid
        FROM tbl_state_m stat
        WHERE
            stat.pk_state_m = $1
            AND (stat.b_isdelete = FALSE OR stat.b_isdelete IS NULL)
    `;
    const result = await pool.query(query, [stateId]);
    return result.rows;
};

// ======================================================
// 3. CHECK DUPLICATE STATE
// ======================================================

// const checkDuplicateState = async (
//     stateName,
//     countryId,
//     stateId = null
// ) => {

//     let query = `
//         SELECT
//             pk_state_m

//         FROM tbl_state_m

//         WHERE
//             LOWER(TRIM(v_state)) = LOWER(TRIM($1))

//             AND fk_country_m = $2

//             AND (
//                 c_status = TRUE
//                 OR c_status IS NULL
//             )
//     `;

//     const params = [
//         stateName,
//         countryId
//     ];


//     if (stateId) {

//         query += `
//             AND pk_state_m <> $3
//         `;

//         params.push(stateId);
//     }


//     query += `
//         LIMIT 1
//     `;


//     const result = await pool.query(
//         query,
//         params
//     );


//     return result.rows.length > 0;
// };

const checkDuplicateState = async (stateName, countryId, stateId = null) => {
    let query = `
        SELECT pk_state_m
        FROM tbl_state_m
        WHERE
            LOWER(TRIM(v_state)) = LOWER(TRIM($1))
            AND fk_country_m = $2
            AND (c_status = TRUE OR c_status IS NULL)
            AND (b_isdelete = FALSE OR b_isdelete IS NULL)
    `;
    const params = [stateName, countryId];

    if (stateId) {
        query += ` AND pk_state_m <> $3`;
        params.push(stateId);
    }

    query += ` LIMIT 1`;
    const result = await pool.query(query, params);
    return result.rows.length > 0;
};
// ======================================================
// 4. CREATE STATE
// ======================================================

const createState = async (stateData) => {

    const query = `
        INSERT INTO tbl_state_m
        (
            v_state,
            dt_createdon,
            fk_userid,
            fk_country_m,
            c_status
        )

        VALUES
        (
            $1,
            CURRENT_TIMESTAMP,
            $2,
            $3,
            TRUE
        )

        RETURNING
            pk_state_m AS stateid
    `;


    const result = await pool.query(
        query,
        [
            stateData.stateName,
            stateData.fkUserId,
            stateData.countryId
        ]
    );


    return result.rows[0];
};


// ======================================================
// 5. UPDATE STATE
// ======================================================

const updateState = async (
    stateId,
    stateData
) => {

    const query = `
        UPDATE tbl_state_m

        SET
            v_state = $1,
            dt_updatedon = CURRENT_TIMESTAMP,
            fk_userid = $2,
            fk_country_m = $3,
            c_status = TRUE

        WHERE
            pk_state_m = $4

        RETURNING
            pk_state_m AS stateid
    `;


    const result = await pool.query(
        query,
        [
            stateData.stateName,
            stateData.fkUserId,
            stateData.countryId,
            stateId
        ]
    );


    return result.rows[0];
};


// ======================================================
// 6. DELETE STATE
// ======================================================

// const deleteState = async (
//     stateId,
//     fkUserId
// ) => {

//     const query = `
//         UPDATE tbl_state_m

//         SET
//             dt_updatedon = CURRENT_TIMESTAMP,
//             fk_userid = $1,
//             b_isdelete = true

//         WHERE
//             pk_state_m = $2

//         RETURNING
//             pk_state_m AS stateid
//     `;


//     const result = await pool.query(
//         query,
//         [
//             fkUserId,
//             stateId
//         ]
//     );


//     return result.rows[0];
// };
const deleteState = async (stateId, fkUserId) => {
    const query = `
        UPDATE tbl_state_m
        SET
            dt_updatedon = CURRENT_TIMESTAMP,
            fk_userid = $1,
            b_isdelete = TRUE,
            c_status = FALSE
        WHERE
            pk_state_m = $2
            AND (b_isdelete = FALSE OR b_isdelete IS NULL)
        RETURNING
            pk_state_m AS stateid
    `;
    const result = await pool.query(query, [fkUserId, stateId]);
    return result.rows[0];
};

// ======================================================
// 7. GET STATES BY COUNTRY
// ======================================================

// const getStatesByCountry = async (
//     countryId
// ) => {

//     const query = `
//         SELECT
//             pk_state_m AS stateid,
//             v_state AS statename

//         FROM tbl_state_m

//         WHERE
//             fk_country_m = $1

//             AND (
//                 c_status = TRUE
//                 OR c_status IS NULL
//             )

//         ORDER BY
//             v_state
//     `;


//     const result = await pool.query(
//         query,
//         [countryId]
//     );


//     return result.rows;
// };
const getStatesByCountry = async (countryId) => {
    const query = `
        SELECT
            pk_state_m AS stateid,
            v_state AS statename
        FROM tbl_state_m
        WHERE
            fk_country_m = $1
            AND (c_status = TRUE OR c_status IS NULL)
            AND (b_isdelete = FALSE OR b_isdelete IS NULL)
        ORDER BY
            v_state
    `;
    const result = await pool.query(query, [countryId]);
    return result.rows;
};

// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getStates,
    getStateById,
    checkDuplicateState,
    createState,
    updateState,
    deleteState,
    getStatesByCountry

};
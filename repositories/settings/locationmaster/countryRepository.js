const pool = require("../../../config/db");


// ======================================================
// 1. GET ALL COUNTRIES
// ======================================================

// const getCountries = async () => {

//     const query = `
//         SELECT
//             pk_country_m AS countryid,
//             v_country AS countryname

//         FROM tbl_country_m

//         WHERE
//             c_status = TRUE
//             OR c_status IS NULL

//         ORDER BY
//             pk_country_m DESC
//     `;

//     const result = await pool.query(query);

//     return result.rows;
// };

const getCountries = async () => {
    const query = `
        SELECT
            pk_country_m AS countryid,
            v_country AS countryname
        FROM tbl_country_m
        WHERE
            (c_status = TRUE OR c_status IS NULL)
            AND (b_isdelete = FALSE OR b_isdelete IS NULL) -- HIDE DELETED RECORDS
        ORDER BY
            pk_country_m DESC
    `;

    const result = await pool.query(query);
    return result.rows;
};
// ======================================================
// 2. GET COUNTRY BY ID
// ======================================================

const getCountryById = async (countryId) => {

    const query = `
        SELECT
            pk_country_m AS countryid,
            v_country AS countryname

        FROM tbl_country_m

        WHERE
            pk_country_m = $1
    `;

    const result = await pool.query(
        query,
        [countryId]
    );

    return result.rows;
};


// ======================================================
// 3. CREATE COUNTRY
// ======================================================

const createCountry = async (countryData) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // -----------------------------------------------
        // Check duplicate country
        // -----------------------------------------------

        const checkQuery = `
            SELECT
                pk_country_m

            FROM tbl_country_m

            WHERE
                LOWER(TRIM(v_country))
                =
                LOWER(TRIM($1))

                AND (
                    c_status = TRUE
                    OR c_status IS NULL
                )

            LIMIT 1
        `;

        const checkResult = await client.query(
            checkQuery,
            [
                countryData.countryName
            ]
        );


        if (checkResult.rows.length > 0) {

            throw new Error(
                "This record is already exists."
            );
        }


        // -----------------------------------------------
        // INSERT COUNTRY
        // -----------------------------------------------

        const insertQuery = `
            INSERT INTO tbl_country_m
            (
                v_country,
                dt_createdon,
                fk_userid,
                c_status
            )

            VALUES
            (
                $1,
                CURRENT_TIMESTAMP,
                $2,
                TRUE
            )

            RETURNING
                pk_country_m AS countryid,
                v_country AS countryname
        `;

        const result = await client.query(
            insertQuery,
            [
                countryData.countryName,
                countryData.fkUserId
            ]
        );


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
// 4. UPDATE COUNTRY
// ======================================================

const updateCountry = async (
    countryId,
    countryData
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // -----------------------------------------------
        // Check duplicate country
        // -----------------------------------------------

        const checkQuery = `
            SELECT
                pk_country_m

            FROM tbl_country_m

            WHERE
                LOWER(TRIM(v_country))
                =
                LOWER(TRIM($1))

                AND pk_country_m <> $2

                AND (
                    c_status = TRUE
                    OR c_status IS NULL
                )

            LIMIT 1
        `;

        const checkResult = await client.query(
            checkQuery,
            [
                countryData.countryName,
                countryId
            ]
        );


        if (checkResult.rows.length > 0) {

            throw new Error(
                "This record is already exists."
            );
        }


        // -----------------------------------------------
        // UPDATE COUNTRY
        // -----------------------------------------------

        const updateQuery = `
            UPDATE tbl_country_m

            SET
                v_country = $1,
                dt_updatedon = CURRENT_TIMESTAMP,
                fk_userid = $2,
                c_status = TRUE

            WHERE
                pk_country_m = $3

            RETURNING
                pk_country_m AS countryid,
                v_country AS countryname
        `;

        const result = await client.query(
            updateQuery,
            [
                countryData.countryName,
                countryData.fkUserId,
                countryId
            ]
        );


        if (result.rows.length === 0) {

            throw new Error(
                "Country not found."
            );
        }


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
// 5. DELETE COUNTRY
// ======================================================

// const deleteCountry = async (
//     countryId,
//     fkUserId
// ) => {

//     const query = `
//         UPDATE tbl_country_m

//         SET
//             b_isdelete = FALSE,
//             dt_updatedon = CURRENT_TIMESTAMP,
//             fk_userid = $1

//         WHERE
//             pk_country_m = $2

//             AND (
//                 b_isdelete = TRUE
//                 OR b_isdelete IS NULL
//             )

//         RETURNING
//             pk_country_m AS countryid
//     `;

//     const result = await pool.query(
//         query,
//         [
//             fkUserId ,
//             countryId
//         ]
//     );


//     if (result.rows.length === 0) {

//         throw new Error(
//             "Country not found."
//         );
//     }


//     return result.rows[0];
// };
const deleteCountry = async (countryId, fkUserId) => {
    const query = `
        UPDATE tbl_country_m
        SET
            b_isdelete = TRUE,       -- MARK AS DELETED
            c_status = FALSE,        -- MARK AS INACTIVE
            dt_updatedon = CURRENT_TIMESTAMP,
            fk_userid = $1
        WHERE
            pk_country_m = $2
            AND (
                b_isdelete = FALSE
                OR b_isdelete IS NULL
            )
        RETURNING
            pk_country_m AS countryid
    `;

    const result = await pool.query(query, [fkUserId, countryId]);

    if (result.rows.length === 0) {
        throw new Error("Country not found or already deleted.");
    }

    return result.rows[0];
};


// countryRepository.js ke andar

const getCountryDropdown = async () => {
    const query = `
        SELECT
            pk_country_m AS countryid,
            v_country AS countryname
        FROM tbl_country_m
        WHERE (c_status = TRUE OR c_status IS NULL)
        AND (b_isdelete = FALSE OR b_isdelete IS NULL)
    `;
    const result = await pool.query(query);
    return result.rows;
};

// 👇 YEH LINE SABSE ZAROORI HAI (Export karna mat bhoolna)
module.exports = {
    // baaki functions...
    getCountryDropdown
};

// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getCountries,
    getCountryById,
    createCountry,
    updateCountry,
    deleteCountry,
    getCountryDropdown

};
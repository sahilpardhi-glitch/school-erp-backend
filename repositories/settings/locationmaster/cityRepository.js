const pool = require("../../../config/db");

// ======================================================
// 1. GET ALL CITIES
// ======================================================
const getCities = async () => {
    const query = `
        SELECT
            city.pk_city_m AS cityid,
            city.v_city AS cityname,
            stat.pk_state_m AS stateid,
            stat.v_state AS statename,
            country.pk_country_m AS countryid,
            country.v_country AS countryname
        FROM tbl_city_m city
        INNER JOIN tbl_state_m stat
            ON stat.pk_state_m = city.fk_state_m
        INNER JOIN tbl_country_m country
            ON country.pk_country_m = stat.fk_country_m
        WHERE (city.c_status = TRUE OR city.c_status IS NULL)
          AND (city."b_isdelete" = FALSE OR city."b_isdelete" IS NULL)
        ORDER BY
            country.v_country,
            stat.v_state,
            city.v_city
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// 2. GET CITY BY ID
// ======================================================
const getCityById = async (cityId) => {
    const query = `
        SELECT
            city.pk_city_m AS cityid,
            city.v_city AS cityname,
            stat.pk_state_m AS stateid,
            stat.v_state AS statename,
            country.pk_country_m AS countryid,
            country.v_country AS countryname
        FROM tbl_city_m city
        INNER JOIN tbl_state_m stat
            ON stat.pk_state_m = city.fk_state_m
        INNER JOIN tbl_country_m country
            ON country.pk_country_m = stat.fk_country_m
        WHERE city.pk_city_m = $1
          AND (city.c_status = TRUE OR city.c_status IS NULL)
          AND (city."b_isdelete" = FALSE OR city."b_isdelete" IS NULL)
    `;
    const result = await pool.query(query, [cityId]);
    return result.rows;
};

// ======================================================
// 3. CHECK DUPLICATE CITY
// ======================================================
const checkDuplicateCity = async (cityName, stateId, cityId = null) => {
    let query = `
        SELECT pk_city_m
        FROM tbl_city_m
        WHERE LOWER(TRIM(v_city)) = LOWER(TRIM($1))
          AND fk_state_m = $2
          AND (c_status = TRUE OR c_status IS NULL)
          AND ("b_isdelete" = FALSE OR "b_isdelete" IS NULL)
    `;
    const params = [cityName, stateId];

    if (cityId) {
        query += ` AND pk_city_m <> $3`;
        params.push(cityId);
    }

    query += ` LIMIT 1`;
    const result = await pool.query(query, params);
    return result.rows.length > 0;
};

// ======================================================
// 4. CREATE CITY
// ======================================================
const createCity = async (cityData) => {
    const query = `
        INSERT INTO tbl_city_m
        (
            v_city,
            dt_createdon,
            fk_userid,
            fk_state_m,
            c_status,
            "b_isdelete"
        )
        VALUES
        (
            $1,
            CURRENT_TIMESTAMP,
            $2,
            $3,
            TRUE,
            FALSE
        )
        RETURNING pk_city_m AS cityid
    `;
    const result = await pool.query(query, [
        cityData.cityName,
        cityData.fkUserId,
        cityData.stateId
    ]);
    return result.rows[0];
};

// ======================================================
// 5. UPDATE CITY
// ======================================================
const updateCity = async (cityId, cityData) => {
    const query = `
        UPDATE tbl_city_m
        SET
            v_city = $1,
            dt_updatedon = CURRENT_TIMESTAMP,
            fk_userid = $2,
            fk_state_m = $3,
            c_status = TRUE,
            "b_isdelete" = FALSE
        WHERE pk_city_m = $4
        RETURNING pk_city_m AS cityid
    `;
    const result = await pool.query(query, [
        cityData.cityName,
        cityData.fkUserId,
        cityData.stateId,
        cityId
    ]);
    return result.rows[0];
};

// ======================================================
// 6. DELETE CITY (Soft Delete)
// ======================================================
const deleteCity = async (cityId, fkUserId) => {
    const query = `
        UPDATE tbl_city_m
        SET
            dt_updatedon = CURRENT_TIMESTAMP,
            fk_userid = $1,
            c_status = FALSE,
            "b_isdelete" = TRUE
        WHERE pk_city_m = $2
        RETURNING pk_city_m AS cityid
    `;
    const result = await pool.query(query, [
        fkUserId,
        cityId
    ]);
    return result.rows[0];
};

// ======================================================
// 7. GET CITIES BY STATE (Dropdown Filter)
// ======================================================
const getCitiesByState = async (stateId) => {
    const query = `
        SELECT
            pk_city_m AS cityid,
            v_city AS cityname
        FROM tbl_city_m
        WHERE fk_state_m = $1
          AND (c_status = TRUE OR c_status IS NULL)
          AND ("b_isdelete" = FALSE OR "b_isdelete" IS NULL)
        ORDER BY v_city ASC
    `;
    const result = await pool.query(query, [stateId]);
    return result.rows;
};

// ======================================================
// EXPORT
// ======================================================
module.exports = {
    getCities,
    getCityById,
    checkDuplicateCity,
    createCity,
    updateCity,
    deleteCity,
    getCitiesByState
};
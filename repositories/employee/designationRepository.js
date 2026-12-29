const pool = require("../../config/db");

// ======================================================
// 1. GET ALL DESIGNATIONS
// ======================================================
const getDesignations = async () => {
    const query = `
        SELECT
            pk_designation_m AS designationid,
            v_designation AS designationname
        FROM tbl_designation_m
        WHERE
            (c_status = TRUE OR c_status IS NULL)
            AND (b_isdelete = FALSE OR b_isdelete IS NULL) -- HIDE DELETED RECORDS
        ORDER BY
            pk_designation_m DESC
    `;

    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// 2. GET DESIGNATION BY ID
// ======================================================
const getDesignationById = async (designationId) => {
    const query = `
        SELECT
            pk_designation_m AS designationid,
            v_designation AS designationname
        FROM tbl_designation_m
        WHERE
            pk_designation_m = $1
    `;

    const result = await pool.query(query, [designationId]);
    return result.rows;
};

// ======================================================
// 3. CREATE DESIGNATION
// ======================================================
const createDesignation = async (designationData) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // -----------------------------------------------
        // Check duplicate designation
        // -----------------------------------------------
        const checkQuery = `
            SELECT
                pk_designation_m
            FROM tbl_designation_m
            WHERE
                LOWER(TRIM(v_designation)) = LOWER(TRIM($1))
                AND (
                    c_status = TRUE
                    OR c_status IS NULL
                )
            LIMIT 1
        `;

        const checkResult = await client.query(checkQuery, [
            designationData.designationName
        ]);

        if (checkResult.rows.length > 0) {
            throw new Error("This record already exists.");
        }

        // -----------------------------------------------
        // INSERT DESIGNATION
        // -----------------------------------------------
        const insertQuery = `
            INSERT INTO tbl_designation_m
            (
                v_designation,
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
                pk_designation_m AS designationid,
                v_designation AS designationname
        `;

        const result = await client.query(insertQuery, [
            designationData.designationName,
            designationData.fkUserId
        ]);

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
// 4. UPDATE DESIGNATION
// ======================================================
const updateDesignation = async (designationId, designationData) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // -----------------------------------------------
        // Check duplicate designation
        // -----------------------------------------------
        const checkQuery = `
            SELECT
                pk_designation_m
            FROM tbl_designation_m
            WHERE
                LOWER(TRIM(v_designation)) = LOWER(TRIM($1))
                AND pk_designation_m <> $2
                AND (
                    c_status = TRUE
                    OR c_status IS NULL
                )
            LIMIT 1
        `;

        const checkResult = await client.query(checkQuery, [
            designationData.designationName,
            designationId
        ]);

        if (checkResult.rows.length > 0) {
            throw new Error("This record already exists.");
        }

        // -----------------------------------------------
        // UPDATE DESIGNATION
        // -----------------------------------------------
        const updateQuery = `
            UPDATE tbl_designation_m
            SET
                v_designation = $1,
                dt_updatedon = CURRENT_TIMESTAMP,
                fk_userid = $2,
                c_status = TRUE
            WHERE
                pk_designation_m = $3
            RETURNING
                pk_designation_m AS designationid,
                v_designation AS designationname
        `;

        const result = await client.query(updateQuery, [
            designationData.designationName,
            designationData.fkUserId,
            designationId
        ]);

        if (result.rows.length === 0) {
            throw new Error("Designation not found.");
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
// 5. DELETE DESIGNATION
// ======================================================
const deleteDesignation = async (designationId, fkUserId) => {
    const query = `
        UPDATE tbl_designation_m
        SET
            b_isdelete = TRUE,       -- MARK AS DELETED
            c_status = FALSE,        -- MARK AS INACTIVE
            dt_updatedon = CURRENT_TIMESTAMP,
            fk_userid = $1
        WHERE
            pk_designation_m = $2
            AND (
                b_isdelete = FALSE
                OR b_isdelete IS NULL
            )
        RETURNING
            pk_designation_m AS designationid
    `;

    const result = await pool.query(query, [fkUserId, designationId]);

    if (result.rows.length === 0) {
        throw new Error("Designation not found or already deleted.");
    }

    return result.rows[0];
};

// ======================================================
// 6. DESIGNATION DROPDOWN
// ======================================================
const getDesignationDropdown = async () => {
    const query = `
        SELECT
            pk_designation_m AS designationid,
            v_designation AS designationname
        FROM tbl_designation_m
        WHERE
            c_status = TRUE
            AND (b_isdelete = FALSE OR b_isdelete IS NULL)
        ORDER BY
            v_designation ASC
    `;

    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// EXPORT
// ======================================================
module.exports = {
    getDesignations,
    getDesignationById,
    createDesignation,
    updateDesignation,
    deleteDesignation,
    getDesignationDropdown
};
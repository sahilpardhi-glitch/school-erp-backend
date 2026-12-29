const pool = require("../../config/db");

// ======================================================
// 1. GET ALL DEPARTMENTS
// ======================================================
const getDepartments = async () => {
    const query = `
        SELECT
            pk_department_m AS departmentid,
            v_department AS departmentname
        FROM tbl_department_m
        WHERE
            (c_status = TRUE OR c_status IS NULL)
            AND (b_isdelete = FALSE OR b_isdelete IS NULL) -- HIDE DELETED RECORDS
        ORDER BY
            pk_department_m DESC
    `;

    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// 2. GET DEPARTMENT BY ID
// ======================================================
const getDepartmentById = async (departmentId) => {
    const query = `
        SELECT
            pk_department_m AS departmentid,
            v_department AS departmentname
        FROM tbl_department_m
        WHERE
            pk_department_m = $1
    `;

    const result = await pool.query(query, [departmentId]);
    return result.rows;
};

// ======================================================
// 3. CREATE DEPARTMENT
// ======================================================
const createDepartment = async (departmentData) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // -----------------------------------------------
        // Check duplicate department
        // -----------------------------------------------
        const checkQuery = `
            SELECT
                pk_department_m
            FROM tbl_department_m
            WHERE
                LOWER(TRIM(v_department)) = LOWER(TRIM($1))
                AND (
                    c_status = TRUE
                    OR c_status IS NULL
                )
            LIMIT 1
        `;

        const checkResult = await client.query(checkQuery, [
            departmentData.departmentName
        ]);

        if (checkResult.rows.length > 0) {
            throw new Error("This record already exists.");
        }

        // -----------------------------------------------
        // INSERT DEPARTMENT
        // -----------------------------------------------
        const insertQuery = `
            INSERT INTO tbl_department_m
            (
                v_department,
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
                pk_department_m AS departmentid,
                v_department AS departmentname
        `;

        const result = await client.query(insertQuery, [
            departmentData.departmentName,
            departmentData.fkUserId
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
// 4. UPDATE DEPARTMENT
// ======================================================
const updateDepartment = async (departmentId, departmentData) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // -----------------------------------------------
        // Check duplicate department
        // -----------------------------------------------
        const checkQuery = `
            SELECT
                pk_department_m
            FROM tbl_department_m
            WHERE
                LOWER(TRIM(v_department)) = LOWER(TRIM($1))
                AND pk_department_m <> $2
                AND (
                    c_status = TRUE
                    OR c_status IS NULL
                )
            LIMIT 1
        `;

        const checkResult = await client.query(checkQuery, [
            departmentData.departmentName,
            departmentId
        ]);

        if (checkResult.rows.length > 0) {
            throw new Error("This record already exists.");
        }

        // -----------------------------------------------
        // UPDATE DEPARTMENT
        // -----------------------------------------------
        const updateQuery = `
            UPDATE tbl_department_m
            SET
                v_department = $1,
                dt_updatedon = CURRENT_TIMESTAMP,
                fk_userid = $2,
                c_status = TRUE
            WHERE
                pk_department_m = $3
            RETURNING
                pk_department_m AS departmentid,
                v_department AS departmentname
        `;

        const result = await client.query(updateQuery, [
            departmentData.departmentName,
            departmentData.fkUserId,
            departmentId
        ]);

        if (result.rows.length === 0) {
            throw new Error("Department not found.");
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
// 5. DELETE DEPARTMENT
// ======================================================
const deleteDepartment = async (departmentId, fkUserId) => {
    const query = `
        UPDATE tbl_department_m
        SET
            b_isdelete = TRUE,       -- MARK AS DELETED
            c_status = FALSE,        -- MARK AS INACTIVE
            dt_updatedon = CURRENT_TIMESTAMP,
            fk_userid = $1
        WHERE
            pk_department_m = $2
            AND (
                b_isdelete = FALSE
                OR b_isdelete IS NULL
            )
        RETURNING
            pk_department_m AS departmentid
    `;

    const result = await pool.query(query, [fkUserId, departmentId]);

    if (result.rows.length === 0) {
        throw new Error("Department not found or already deleted.");
    }

    return result.rows[0];
};

// ======================================================
// 6. DEPARTMENT DROPDOWN
// ======================================================
const getDepartmentDropdown = async () => {
    const query = `
        SELECT
            pk_department_m AS departmentid,
            v_department AS departmentname
        FROM tbl_department_m
        WHERE
            c_status = TRUE
            AND (b_isdelete = FALSE OR b_isdelete IS NULL)
        ORDER BY
            v_department ASC
    `;

    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// EXPORT
// ======================================================
module.exports = {
    getDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getDepartmentDropdown
};
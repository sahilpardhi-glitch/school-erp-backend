const pool = require("../../config/db");

// ======================================================
// 1. GET ALL SUBDEPARTMENTS
// ======================================================
const getSubdepartments = async () => {
    const query = `
        SELECT
            subdept.pk_subdepartment_m AS subdepartmentid,
            subdept.v_subdepartment AS subdepartmentname,
            subdept.fk_department_m AS departmentid,
            dept.v_department AS departmentname
        FROM tbl_subdepartment_m subdept
        INNER JOIN tbl_department_m dept
            ON dept.pk_department_m = subdept.fk_department_m
        WHERE
            (subdept.c_status = TRUE OR subdept.c_status IS NULL)
            AND (subdept.b_isdelete = FALSE OR subdept.b_isdelete IS NULL)
            AND (dept.b_isdelete = FALSE OR dept.b_isdelete IS NULL)
        ORDER BY
            dept.v_department,
            subdept.v_subdepartment
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// 2. GET SUBDEPARTMENT BY ID
// ======================================================
const getSubdepartmentById = async (subdepartmentId) => {
    const query = `
        SELECT
            subdept.pk_subdepartment_m AS subdepartmentid,
            subdept.v_subdepartment AS subdepartmentname,
            subdept.fk_department_m AS departmentid
        FROM tbl_subdepartment_m subdept
        WHERE
            subdept.pk_subdepartment_m = $1
            AND (subdept.b_isdelete = FALSE OR subdept.b_isdelete IS NULL)
    `;
    const result = await pool.query(query, [subdepartmentId]);
    return result.rows;
};

// ======================================================
// 3. CHECK DUPLICATE SUBDEPARTMENT
// ======================================================
const checkDuplicateSubdepartment = async (subdepartmentName, departmentId, subdepartmentId = null) => {
    let query = `
        SELECT pk_subdepartment_m
        FROM tbl_subdepartment_m
        WHERE
            LOWER(TRIM(v_subdepartment)) = LOWER(TRIM($1))
            AND fk_department_m = $2
            AND (c_status = TRUE OR c_status IS NULL)
            AND (b_isdelete = FALSE OR b_isdelete IS NULL)
    `;
    const params = [subdepartmentName, departmentId];

    if (subdepartmentId) {
        query += ` AND pk_subdepartment_m <> $3`;
        params.push(subdepartmentId);
    }
    
    query += ` LIMIT 1`;
    const result = await pool.query(query, params);
    return result.rows.length > 0;
};

// ======================================================
// 4. CREATE SUBDEPARTMENT
// ======================================================
const createSubdepartment = async (subdepartmentData) => {
    const query = `
        INSERT INTO tbl_subdepartment_m
        (
            v_subdepartment,
            dt_createdon,
            fk_userid,
            fk_department_m,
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
            pk_subdepartment_m AS subdepartmentid
    `;

    const result = await pool.query(
        query,
        [
            subdepartmentData.subdepartmentName,
            subdepartmentData.fkUserId,
            subdepartmentData.departmentId
        ]
    );

    return result.rows[0];
};

// ======================================================
// 5. UPDATE SUBDEPARTMENT
// ======================================================
const updateSubdepartment = async (subdepartmentId, subdepartmentData) => {
    const query = `
        UPDATE tbl_subdepartment_m
        SET
            v_subdepartment = $1,
            dt_updatedon = CURRENT_TIMESTAMP,
            fk_userid = $2,
            fk_department_m = $3,
            c_status = TRUE
        WHERE
            pk_subdepartment_m = $4
        RETURNING
            pk_subdepartment_m AS subdepartmentid
    `;

    const result = await pool.query(
        query,
        [
            subdepartmentData.subdepartmentName,
            subdepartmentData.fkUserId,
            subdepartmentData.departmentId,
            subdepartmentId
        ]
    );

    return result.rows[0];
};

// ======================================================
// 6. DELETE SUBDEPARTMENT
// ======================================================
const deleteSubdepartment = async (subdepartmentId, fkUserId) => {
    const query = `
        UPDATE tbl_subdepartment_m
        SET
            dt_updatedon = CURRENT_TIMESTAMP,
            fk_userid = $1,
            b_isdelete = TRUE,
            c_status = FALSE
        WHERE
            pk_subdepartment_m = $2
            AND (b_isdelete = FALSE OR b_isdelete IS NULL)
        RETURNING
            pk_subdepartment_m AS subdepartmentid
    `;
    const result = await pool.query(query, [fkUserId, subdepartmentId]);
    return result.rows[0];
};

// ======================================================
// 7. GET SUBDEPARTMENTS BY DEPARTMENT
// ======================================================
const getSubdepartmentsByDepartment = async (departmentId) => {
    const query = `
        SELECT
            pk_subdepartment_m AS subdepartmentid,
            v_subdepartment AS subdepartmentname
        FROM tbl_subdepartment_m
        WHERE
            fk_department_m = $1
            AND (c_status = TRUE OR c_status IS NULL)
            AND (b_isdelete = FALSE OR b_isdelete IS NULL)
        ORDER BY
            v_subdepartment
    `;
    const result = await pool.query(query, [departmentId]);
    return result.rows;
};

// ======================================================
// EXPORT
// ======================================================
module.exports = {
    getSubdepartments,
    getSubdepartmentById,
    checkDuplicateSubdepartment,
    createSubdepartment,
    updateSubdepartment,
    deleteSubdepartment,
    getSubdepartmentsByDepartment
};
const pool = require("../../config/db");

// Get all holidays
const getAllHolidays = async () => {
    const query = `
        SELECT 
            h.pk_holiday_m AS "id",
            h.fk_sessionid AS "sessionId",
            CAST(h.fk_sessionid AS VARCHAR) AS "sessionName",
            h.fk_departmentid AS "departmentId",
            CAST(h.fk_departmentid AS VARCHAR) AS "departmentName",
            TO_CHAR(h.d_holidaydate, 'YYYY-MM-DD') AS "holidayDate",
            h.v_remark AS "remark",
            h.fk_userid AS "fkUserId",
            h.d_createddate AS "createDate"
        FROM public.tbl_holiday_m h
        ORDER BY h.d_holidaydate DESC, h.pk_holiday_m DESC;
    `;
    const result = await pool.query(query);
    return result.rows;
};

// Get single holiday by ID
const getHolidayById = async (id) => {
    const query = `
        SELECT 
            pk_holiday_m AS "id",
            fk_sessionid AS "sessionId",
            fk_departmentid AS "departmentId",
            TO_CHAR(d_holidaydate, 'YYYY-MM-DD') AS "holidayDate",
            v_remark AS "remark",
            fk_userid AS "fkUserId",
            d_createddate AS "createDate"
        FROM public.tbl_holiday_m
        WHERE pk_holiday_m = $1;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

// Check duplicate holiday for the same session, department & date
const checkDuplicateHoliday = async (sessionId, departmentId, holidayDate, excludeId = null) => {
    let query = `
        SELECT pk_holiday_m 
        FROM public.tbl_holiday_m 
        WHERE fk_sessionid = $1 
          AND fk_departmentid = $2
          AND d_holidaydate::date = $3::date
    `;
    const params = [sessionId, departmentId, holidayDate];

    if (excludeId) {
        query += ` AND pk_holiday_m <> $4`;
        params.push(excludeId);
    }

    const result = await pool.query(query, params);
    return result.rows.length > 0;
};

// Insert new holiday
const createHoliday = async ({ sessionId, departmentId, holidayDate, remark, fkUserId }) => {
    const query = `
        INSERT INTO public.tbl_holiday_m (
            fk_sessionid,
            fk_departmentid,
            d_holidaydate,
            v_remark,
            fk_userid,
            d_createddate
        )
        VALUES ($1, $2, $3::date, $4, $5, NOW())
        RETURNING 
            pk_holiday_m AS "id",
            fk_sessionid AS "sessionId",
            fk_departmentid AS "departmentId",
            TO_CHAR(d_holidaydate, 'YYYY-MM-DD') AS "holidayDate",
            v_remark AS "remark",
            fk_userid AS "fkUserId",
            d_createddate AS "createDate";
    `;
    const result = await pool.query(query, [sessionId, departmentId, holidayDate, remark, fkUserId]);
    return result.rows[0];
};

// Update existing holiday
const updateHoliday = async (id, { sessionId, departmentId, holidayDate, remark, fkUserId }) => {
    const query = `
        UPDATE public.tbl_holiday_m
        SET 
            fk_sessionid = $1,
            fk_departmentid = $2,
            d_holidaydate = $3::date,
            v_remark = $4,
            fk_userid = $5
        WHERE pk_holiday_m = $6
        RETURNING 
            pk_holiday_m AS "id",
            fk_sessionid AS "sessionId",
            fk_departmentid AS "departmentId",
            TO_CHAR(d_holidaydate, 'YYYY-MM-DD') AS "holidayDate",
            v_remark AS "remark",
            fk_userid AS "fkUserId",
            d_createddate AS "createDate";
    `;
    const result = await pool.query(query, [sessionId, departmentId, holidayDate, remark, fkUserId, id]);
    return result.rows[0];
};

// Delete holiday
const deleteHoliday = async (id) => {
    const query = `
        DELETE FROM public.tbl_holiday_m
        WHERE pk_holiday_m = $1
        RETURNING pk_holiday_m AS "id";
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

module.exports = {
    getAllHolidays,
    getHolidayById,
    checkDuplicateHoliday,
    createHoliday,
    updateHoliday,
    deleteHoliday
};
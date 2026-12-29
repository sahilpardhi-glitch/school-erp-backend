const pool = require("../../../config/db");


// ======================================================
// 1. GET ALL SESSIONS
// ======================================================

const getSessions = async () => {

    const query = `
        SELECT
            pk_session_m AS sessionid,

            TO_CHAR(
                dt_startyear,
                'DD/MM/YYYY'
            ) AS startdatestr,

            TO_CHAR(
                dt_endyear,
                'DD/MM/YYYY'
            ) AS enddatestr,

            TO_CHAR(
                dt_startyear,
                'FMMonth,YYYY'
            )
            || '---' ||
            TO_CHAR(
                dt_endyear,
                'FMMonth,YYYY'
            ) AS session_text,

            c_status AS status

        FROM tbl_session_m

        WHERE
            ("b_isdelete" = FALSE
             OR "b_isdelete" IS NULL)

        ORDER BY
            pk_session_m DESC
    `;

    const result = await pool.query(query);

    return result.rows;
};


// ======================================================
// 2. GET SESSION BY ID
// ======================================================

const getSessionById = async (sessionId) => {

    const query = `
        SELECT
            pk_session_m AS sessionid,

            TO_CHAR(
                dt_startyear,
                'YYYY-MM-DD'
            ) AS startdate,

            TO_CHAR(
                dt_endyear,
                'YYYY-MM-DD'
            ) AS enddate,

            c_status AS status

        FROM tbl_session_m

        WHERE
            pk_session_m = $1
            AND (
                "b_isdelete" = FALSE
                OR "b_isdelete" IS NULL
            )
    `;

    const result = await pool.query(
        query,
        [sessionId]
    );

    return result.rows;
};


// ======================================================
// 3. CREATE SESSION
// ======================================================

const createSession = async (sessionData) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // -----------------------------------------------
        // Check duplicate / overlapping session
        // -----------------------------------------------

        const checkQuery = `
            SELECT pk_session_m

            FROM tbl_session_m

            WHERE
                dt_startyear <= $2
                AND dt_endyear >= $1

                AND (
                    "b_isdelete" = FALSE
                    OR "b_isdelete" IS NULL
                )

            LIMIT 1
        `;

        const checkResult = await client.query(
            checkQuery,
            [
                sessionData.startDate,
                sessionData.endDate
            ]
        );


        if (checkResult.rows.length > 0) {

            throw new Error(
                "Start Session or End Session already exists."
            );
        }


        // -----------------------------------------------
        // If current session = true
        // make all other sessions false
        // -----------------------------------------------

        if (sessionData.status === true) {

            await client.query(`
                UPDATE tbl_session_m
                SET c_status = FALSE
                WHERE
                    "b_isdelete" = FALSE
                    OR "b_isdelete" IS NULL
            `);
        }


        // -----------------------------------------------
        // INSERT
        // -----------------------------------------------

        const insertQuery = `
            INSERT INTO tbl_session_m
            (
                dt_startyear,
                dt_endyear,
                c_status,
                dt_createdon,
                fk_userid,
                "b_isdelete"
            )

            VALUES
            (
                $1,
                $2,
                $3,
                CURRENT_TIMESTAMP,
                $4,
                FALSE
            )

            RETURNING
                pk_session_m AS sessionid
        `;

        const result = await client.query(
            insertQuery,
            [
                sessionData.startDate,
                sessionData.endDate,
                sessionData.status || false,
                sessionData.fkUserId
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
// 4. UPDATE SESSION
// ======================================================

const updateSession = async (
    sessionId,
    sessionData
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // -----------------------------------------------
        // Check overlapping session
        // -----------------------------------------------

        const checkQuery = `
            SELECT pk_session_m

            FROM tbl_session_m

            WHERE
                dt_startyear <= $2
                AND dt_endyear >= $1

                AND pk_session_m <> $3

                AND (
                    "b_isdelete" = FALSE
                    OR "b_isdelete" IS NULL
                )

            LIMIT 1
        `;

        const checkResult = await client.query(
            checkQuery,
            [
                sessionData.startDate,
                sessionData.endDate,
                sessionId
            ]
        );


        if (checkResult.rows.length > 0) {

            throw new Error(
                "Start Session or End Session already exists."
            );
        }


        // -----------------------------------------------
        // Current session handling
        // -----------------------------------------------

        if (sessionData.status === true) {

            await client.query(`
                UPDATE tbl_session_m
                SET c_status = FALSE
                WHERE
                    pk_session_m <> $1
                    AND (
                        "b_isdelete" = FALSE
                        OR "b_isdelete" IS NULL
                    )
            `, [sessionId]);
        }


        // -----------------------------------------------
        // UPDATE
        // -----------------------------------------------

        const updateQuery = `
            UPDATE tbl_session_m

            SET
                dt_startyear = $1,
                dt_endyear = $2,
                c_status = $3,
                dt_updatedon = CURRENT_TIMESTAMP,
                fk_userid = $4,
                "b_isdelete" = FALSE

            WHERE
                pk_session_m = $5

            RETURNING
                pk_session_m AS sessionid
        `;

        const result = await client.query(
            updateQuery,
            [
                sessionData.startDate,
                sessionData.endDate,
                sessionData.status || false,
                sessionData.fkUserId,
                sessionId
            ]
        );


        if (result.rows.length === 0) {

            throw new Error(
                "Session not found."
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
// 5. DELETE SESSION
// ======================================================

const deleteSession = async (
    sessionId,
    fkUserId
) => {

    const query = `
        UPDATE tbl_session_m

        SET
            fk_userid = $1,
            dt_updatedon = CURRENT_TIMESTAMP,
            "b_isdelete" = TRUE

        WHERE
            pk_session_m = $2

            AND (
                c_status = FALSE
                OR c_status IS NULL
            )

        RETURNING
            pk_session_m AS sessionid
    `;

    const result = await pool.query(
        query,
        [
            fkUserId,
            sessionId
        ]
    );


    if (result.rows.length === 0) {

        throw new Error(
            "Session not found or current session cannot be deleted."
        );
    }


    return result.rows[0];
};


// ======================================================
// 6. SESSION DROPDOWN
// ======================================================

const getSessionDropdown = async () => {

    const query = `
        SELECT

            pk_session_m AS sessionid,

            TO_CHAR(
                dt_startyear,
                'FMMonth,YYYY'
            )
            || '---' ||
            TO_CHAR(
                dt_endyear,
                'FMMonth,YYYY'
            ) AS session_text

        FROM tbl_session_m

        WHERE
            ("b_isdelete" = FALSE
             OR "b_isdelete" IS NULL)

        ORDER BY
            pk_session_m DESC
    `;

    const result = await pool.query(query);

    return result.rows;
};


module.exports = {

    getSessions,
    getSessionById,
    createSession,
    updateSession,
    deleteSession,
    getSessionDropdown

};
const pool = require('../../../config/db');


// ======================================================
// GET DESTINATIONS BY ROUTE
// ======================================================
// Frontend may send:
//     R1
// OR
//     1
//
// R1 = route name/code
// 1  = route primary key
// ======================================================

const getDestinationsByRoute = async (routeId) => {

    const query = `
        SELECT
            VD.pk_destination AS id,
            VD.v_destination AS name
        FROM tbl_vehicledestination VD
        INNER JOIN tbl_vehicleroute VR
            ON VR.pk_route = VD.fk_route
        WHERE
            VR.v_routename = $1
            OR CAST(VR.pk_route AS TEXT) = $1
        ORDER BY
            VD.v_destination;
    `;

    const { rows } = await pool.query(query, [String(routeId)]);

    return rows;
};


// ======================================================
// GET STUDENTS FOR SEAT ALLOCATION
// ======================================================

const getStudentSeatAllocationList = async (classId, sessionId) => {

    const query = `
        SELECT
            STD_M.v_admissionno
                || ' ('
                || COALESCE(STD_M.v_s_fname, '')
                || ' '
                || COALESCE(STD_M.v_s_mname, '')
                || ' '
                || COALESCE(STD_M.v_s_lname, '')
                || ')' AS "AdmissionNo",

            STD_C.fk_student_m AS "FkId",

            VSA.fk_regno AS "RegNo",

            CASE
                WHEN VSA.fk_route IS NOT NULL
                     AND VSA.fk_destination IS NOT NULL
                THEN
                    COALESCE(VR.v_routename, '')
                    || ', '
                    || COALESCE(VD.v_destination, '')
                ELSE ''
            END AS "Route",

            TO_CHAR(
                VSA.dt_startdate,
                'YYYY-MM-DD'
            ) AS "StartDate",

            TO_CHAR(
                VSA.dt_enddate,
                'YYYY-MM-DD'
            ) AS "EndDate"

        FROM tbl_student_c STD_C

        INNER JOIN tbl_student_m STD_M
            ON STD_M.pk_student_m = STD_C.fk_student_m

        LEFT JOIN tbl_vehicleseatallocation VSA
            ON VSA.fk_regno = STD_M.pk_student_m
            AND VSA.fk_session = $2
            AND VSA.fk_type = 2
            AND VSA.c_status = true

        LEFT JOIN tbl_vehicleroute VR
            ON VR.pk_route = VSA.fk_route

        LEFT JOIN tbl_vehicledestination VD
            ON VD.pk_destination = VSA.fk_destination

        WHERE
            STD_C.fk_classid = $1
            AND STD_C.fk_sessionid = $2
            AND STD_C.b_currentclass = true
            AND STD_M.c_status = true
            AND STD_M.b_tc = false

        ORDER BY
            STD_M.v_s_fname,
            STD_M.v_admissionno;
    `;


    const { rows } = await pool.query(
        query,
        [classId, sessionId]
    );


    return rows.map(row => ({

        id: row.FkId,

        regNo: row.AdmissionNo,

        name: row.AdmissionNo,

        isAllocated: row.RegNo !== null,

        allocatedRouteName: row.Route || "",

        startDate: row.StartDate || "",

        endDate: row.EndDate || "",

        selected: false,

        destinationId: ""

    }));
};


// ======================================================
// SAVE SEAT ALLOCATIONS
// ======================================================

const saveAllocations = async (
    allocations,
    createdBy
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        const insertQuery = `
            INSERT INTO tbl_vehicleseatallocation
            (
                fk_route,
                fk_destination,
                fk_type,
                fk_classdepartment,
                fk_session,
                fk_regno,
                dt_startdate,
                dt_enddate,
                fk_userid,
                c_status
            )
            VALUES
            (
                $1,
                $2,
                $3,
                $4,
                $5,
                $6,
                $7,
                $8,
                $9,
                true
            )
        `;


        for (const alloc of allocations) {

            const values = [

                alloc.routeId,

                alloc.destinationId,

                alloc.userType,

                alloc.classId,

                alloc.sessionId,

                alloc.userId,

                alloc.startDate,

                alloc.endDate,

                createdBy

            ];


            await client.query(
                insertQuery,
                values
            );

        }


        await client.query("COMMIT");

        return true;

    } catch (error) {

        await client.query("ROLLBACK");

        console.error(
            "Transaction Error in saveAllocations:",
            error
        );

        throw error;

    } finally {

        client.release();

    }
};

const getStudentDropdownByRoute = async (routeId, sessionId) => {
    const query = `
    SELECT  
        STD.pk_student_m AS "studentId",  
        STD.v_registrationno AS "registrationNo",
        STD.v_admissionno || ' (' || STD.v_s_fname || ' ' || COALESCE(STD.v_s_mname, '') || ' ' || STD.v_s_lname || ')' AS "studentName"
    FROM tbl_vehicleseatallocation ALLO                      
    INNER JOIN tbl_student_m STD ON STD.pk_student_m = ALLO.fk_regno
    INNER JOIN tbl_student_c STDC ON STD.pk_student_m = STDC.fk_student_m
    WHERE 
        ALLO.fk_route = $1 
        AND ALLO.fk_session = $2  
        AND STDC.b_currentclass = true 
        AND STD.c_status = true  
        AND STD.b_tc = false 
    ORDER BY "studentName";
`;
    // $1 = routeId, $2 = sessionId
    const values = [routeId, sessionId];

    try {
        const { rows } = await pool.query(query, values);
        return rows;
    } catch (error) {
        console.error("Repository Error - getAllocatedStudentsByRoute:", error);
        throw error;
    }
};

const getAllActiveMonths = async () => {
    const query = `
        SELECT 
            pk_month_m AS "monthId",
            v_monthname AS "monthName"
        FROM tbl_month_m 
        WHERE c_status = true
        ORDER BY pk_month_m;
    `;
    const { rows } = await pool.query(query);
    return rows;
};
const getTransFeesAllocationDetails = async (sessionId, routeId, studentId) => {
    const query = `
        SELECT DISTINCT 
            TFA.pk_transfeeallocation_m AS "transFeeAllocationId",
            STD_M.v_admissionno AS "Admission",
            (STD_M.v_s_fname || '  ' || STD_M.v_s_lname) AS "StudentName",
            VR.v_routename AS "Route",
            mth.pk_month_m AS "monthId",     
            mth.v_monthname AS "monthName",  
            TFA.d_transamount AS "feesAmt"    
        FROM tbl_transfeesallocation TFA 
        INNER JOIN tbl_student_m STD_M ON TFA.fk_studentid = STD_M.pk_student_m
        INNER JOIN tbl_student_c STD_C ON STD_M.pk_student_m = STD_C.fk_student_m
        INNER JOIN tbl_vehicleroute VR ON TFA.fk_routeid = VR.pk_route
        INNER JOIN tbl_month_m mth ON TFA.fk_monthid = mth.pk_month_m
        WHERE 
            TFA.fk_sessionid = $1 
            AND TFA.fk_routeid = $2 
            AND TFA.fk_studentid = $3
        ORDER BY mth.pk_month_m;             
    `;

    const values = [sessionId, routeId, studentId];

    try {
        const { rows } = await pool.query(query, values);
        return rows;
    } catch (error) {
        console.error("Repository Error - getTransFeesAllocationDetails:", error);
        throw error;
    }
};

const saveOrUpdateTransFees = async (sessionId, routeId, studentId, feesDetails) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        for (let fee of feesDetails) {

            if (fee.feesAmt && fee.feesAmt !== "") {

                const checkQuery = `
                    SELECT pk_transfeeallocation_m 
                    FROM tbl_transfeesallocation 
                    WHERE fk_sessionid = $1 AND fk_routeid = $2 AND fk_studentid = $3 AND fk_monthid = $4
                `;
                const checkRes = await client.query(checkQuery, [sessionId, routeId, studentId, fee.monthId]);

                if (checkRes.rows.length > 0) {
                    const updateQuery = `
                        UPDATE tbl_transfeesallocation 
                        SET d_transamount = $1, dt_updatedon = CURRENT_TIMESTAMP
                        WHERE pk_transfeeallocation_m = $2
                    `;
                    await client.query(updateQuery, [fee.feesAmt, checkRes.rows[0].pk_transfeeallocation_m]);
                } else {

                    const insertQuery = `
                        INSERT INTO tbl_transfeesallocation (fk_sessionid, fk_routeid, fk_studentid, fk_monthid, d_transamount)
                        VALUES ($1, $2, $3, $4, $5)
                    `;
                    await client.query(insertQuery, [sessionId, routeId, studentId, fee.monthId, fee.feesAmt]);
                }
            }
        }

        await client.query('COMMIT');
        return true;
    } catch (error) {
        await client.query('ROLLBACK');
        console.error("Repository Save Error:", error);
        throw error;
    } finally {
        client.release();
    }
};

const getTransFeesCollectionDetails = async (sessionId, classId, studentId) => {
    try {
        // ==========================================
        // 1. STUDENT TRANSPORT DETAILS
        // ==========================================
        const studentQuery = `
            SELECT DISTINCT 
                SM.pk_student_m,
                SM.v_admissionno AS "admissionNo",
                (SM.v_s_fname || '  ' || COALESCE(SM.v_s_mname, '') || ' ' || SM.v_s_lname) AS "name",
                VR.v_routename AS "route",
                Cls.v_classname AS "className",
                (Ses.dt_startyear || ' - ' || Ses.dt_endyear) AS "session"
            FROM tbl_student_m SM 
            INNER JOIN tbl_student_c SC ON SM.pk_student_m = SC.fk_student_m
            INNER JOIN tbl_vehicleseatallocation VSA ON SM.pk_student_m = VSA.fk_regno
            INNER JOIN tbl_vehicleroute VR ON VSA.fk_route = VR.pk_route
            INNER JOIN tbl_class_m Cls ON SC.fk_classid = Cls.pk_class_m
            INNER JOIN tbl_session_m Ses ON SC.fk_sessionid = Ses.pk_session_m
            WHERE SC.fk_sessionid = $1 
              AND SC.fk_classid = $2 
              AND SM.pk_student_m = $3
            LIMIT 1;
        `;
        const studentRes = await pool.query(studentQuery, [sessionId, classId, studentId]);
        const studentInfo = studentRes.rows.length > 0 ? studentRes.rows[0] : null;

        // ==========================================
        // 2. MONTH-WISE FEES ALLOCATION GRID
        // ==========================================
        const feesGridQuery = `
            SELECT 
                V1.pk_transfeeallocation_m AS "allocationId",
                V2.pk_transfeescoll_m AS "collectionId",
                V1."MonthId" AS "monthId",
                V1."MonthName" AS "monthName",
                V1."Amt" AS "payable",
                (CASE 
                    WHEN (COALESCE(V2.d_balanceamt, 0) > 0 AND V2.v_balpaymode IS NOT NULL AND V2.dt_balancedate IS NOT NULL) 
                    THEN COALESCE(V2.d_paidamount, 0) + COALESCE(V2.d_balanceamt, 0) 
                    ELSE COALESCE(V2.d_paidamount, 0) 
                END) AS "paid",
                (CASE 
                    WHEN (COALESCE(V2.d_balanceamt, 0) > 0 AND V2.v_balpaymode IS NULL AND V2.dt_balancedate IS NULL) 
                    THEN COALESCE(V2.d_balanceamt, 0) 
                    ELSE 0 
                END) AS "balance",
                (CASE 
                    WHEN (V1.pk_transfeeallocation_m = V2.fk_transfeesallo_m) THEN 
                        (CASE 
                            WHEN (COALESCE(V2.d_balanceamt, 0) > 0 AND V2.v_balpaymode IS NULL AND V2.dt_balancedate IS NULL) THEN 'Balance' 
                            ELSE 'Paid' 
                        END) 
                    ELSE 'Unpaid' 
                END) AS "status"
            FROM (
                SELECT DISTINCT 
                    TFA.pk_transfeeallocation_m,
                    mth.pk_month_m AS "MonthId",
                    mth.v_monthname AS "MonthName",
                    TFA.d_transamount AS "Amt"
                FROM tbl_transfeesallocation TFA 
                INNER JOIN tbl_student_m STD_M ON TFA.fk_studentid = STD_M.pk_student_m
                INNER JOIN tbl_student_c STD_C ON STD_M.pk_student_m = STD_C.fk_student_m
                INNER JOIN tbl_month_m mth ON TFA.fk_monthid = mth.pk_month_m
                WHERE TFA.fk_sessionid = $1 
                  AND STD_C.fk_classid = $2 
                  AND TFA.fk_studentid = $3
            ) V1
            LEFT OUTER JOIN (
                SELECT * FROM tbl_transfeescollection 
                WHERE fk_studentid = $3 AND fk_sessionid = $1
            ) V2 ON V1.pk_transfeeallocation_m = V2.fk_transfeesallo_m
            ORDER BY V1."MonthId";
        `;
        const gridRes = await pool.query(feesGridQuery, [sessionId, classId, studentId]);

        // ==========================================
        // 3. CR FEES COLLECTION SUMMARY
        // ==========================================
        const summaryQuery = `
            SELECT DISTINCT 
                CT.pk_crtransfeescoll AS "id",
                CT.d_paidamt AS "paidAmt",
                CT.v_paymentmode AS "mode",
                TO_CHAR(CT.dt_paymentdate, 'DD/MM/YYYY') AS "date"
            FROM tbl_crtransfeescollection CT
            INNER JOIN tbl_student_m SM ON CT.fk_studentid = SM.pk_student_m
            INNER JOIN tbl_student_c SC ON SM.pk_student_m = SC.fk_student_m
            INNER JOIN tbl_class_m cls ON CT.fk_classid = cls.pk_class_m
            WHERE CT.fk_academicyear = $1 
              AND CT.fk_classid = $2 
              AND CT.fk_studentid = $3;
        `;
        const summaryRes = await pool.query(summaryQuery, [sessionId, classId, studentId]);

        // Teeno ka data return karein
        return {
            studentInfo: studentInfo,
            feesDetails: gridRes.rows,
            feesSummary: summaryRes.rows
        };

    } catch (error) {
        console.error("Repository Error - getTransFeesCollectionDetails:", error);
        throw error;
    }
};

// ======================================================
// SAVE TRANSPORT FEES PAYMENT (REPOSITORY)
// ======================================================
const saveTransFeesPayment = async (payload) => {
    const {
        sessionId, classId, routeId, studentId, feesAllocationId,
        monthId, paidAmt, balanceAmt, paymentMode, userId,
        machineName = 'Web UI', ipAddress = '127.0.0.1'
    } = payload;

    const client = await pool.connect(); // Transaction ke liye connect karna zaroori hai

    try {
        // 1. DUPLICATE PAYMENT CHECK (Pichle 2 minute ka check)
        const checkQuery = `
            SELECT pk_crtransfeescoll 
            FROM tbl_crtransfeescollection 
            WHERE fk_academicyear = $1 
              AND fk_classid = $2 
              AND fk_studentid = $3 
              AND d_paidamt = $4 
              AND dt_createdon BETWEEN NOW() - INTERVAL '2 minutes' AND NOW()
        `;
        const checkRes = await client.query(checkQuery, [sessionId, classId, studentId, paidAmt]);

        if (checkRes.rows.length > 0) {
            throw new Error("Duplicate Entry: Same payment was made within the last 2 minutes!");
        }

        // ==========================================
        // TRANSACTION START
        // ==========================================
        await client.query('BEGIN');

        // 2. INSERT INTO tbl_transfeescollection (Month-wise payment detail)
        const insertTransQuery = `
            INSERT INTO tbl_transfeescollection (
                fk_transfeesallo_m, fk_sessionid, fk_routeid, fk_studentid, 
                fk_monthid, d_paidamount, v_paymentmode, dt_paiddate, 
                d_balanceamt, dt_createdon, v_machinename, v_ipaddress, fk_userid
            ) VALUES (
                $1, $2, $3, $4, 
                $5, $6, $7, CURRENT_TIMESTAMP, 
                $8, CURRENT_TIMESTAMP, $9, $10, $11
            )
        `;
        await client.query(insertTransQuery, [
            feesAllocationId, sessionId, routeId, studentId,
            monthId, paidAmt, paymentMode, balanceAmt,
            machineName, ipAddress, userId
        ]);

        // 3. INSERT INTO tbl_crtransfeescollection (Summary / Receipt record)
        const insertCrQuery = `
            INSERT INTO tbl_crtransfeescollection (
                fk_academicyear, fk_classid, fk_studentid, fk_userid, 
                d_paidamt, v_paymentmode, dt_paymentdate, dt_createdon, 
                v_machinename, v_ipaddress
            ) VALUES (
                $1, $2, $3, $4, 
                $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 
                $7, $8
            )
        `;
        await client.query(insertCrQuery, [
            sessionId, classId, studentId, userId,
            paidAmt, paymentMode, machineName, ipAddress
        ]);

        // Agar dono query pass ho gayi, toh data permanently save kar do
        await client.query('COMMIT');
        return true;

    } catch (error) {
        // Agar kahin bhi error aayi, toh dono tables se data wapas hata do (Rollback)
        await client.query('ROLLBACK');
        console.error("Repository Save Payment Error:", error);
        throw error;
    } finally {
        client.release(); // Connection free karein
    }
};

// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getDestinationsByRoute,

    getStudentSeatAllocationList,

    saveAllocations,

    getStudentDropdownByRoute,

    getTransFeesAllocationDetails,

    getAllActiveMonths,

    saveOrUpdateTransFees,

    getTransFeesCollectionDetails,

    saveTransFeesPayment

};
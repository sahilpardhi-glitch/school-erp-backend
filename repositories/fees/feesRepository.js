const pool = require('../../config/db');

//============================================================
//Term Fees Collection
//===========================================================
// ======================================================
// GET STUDENT DROPDOWN BY SESSION + CLASS
// Reuses the same tbl_student_m + tbl_student_c join pattern
// already validated in attendanceRepository.js
// ======================================================

const getStudentDropdownByClass = async (sessionId, classId) => {

    const query = `
        SELECT DISTINCT
            tsm.pk_student_m AS "StudentId",

            CONCAT(
                tsm.v_admissionno,
                ' (',
                TRIM(
                    CONCAT(
                        tsm.v_s_fname,
                        ' ',
                        COALESCE(tsm.v_s_lname, '')
                    )
                ),
                ')'
            ) AS "RegistrationNo"

        FROM public.tbl_student_m tsm

        INNER JOIN public.tbl_student_c tsc
            ON tsm.pk_student_m = tsc.fk_student_m

        WHERE tsc.fk_classid = $1
          AND tsc.fk_sessionid = $2
          AND tsm.b_tc = false

        ORDER BY "RegistrationNo", "StudentId";
    `;

    const result = await pool.query(query, [classId, sessionId]);

    return result.rows;
};

const getStudentFeesDetails = async (sessionId, classId, studentId) => {
    const client = await pool.connect();

    try {
        // 1. STUDENT DETAILS QUERY
        const studentQuery = `
            SELECT 
                m.v_admissionno AS "admissionNo",
                TRIM(m.v_s_fname || ' ' || COALESCE(m.v_s_mname, '') || ' ' || COALESCE(m.v_s_lname, '')) AS "studentName",
                cls.v_classname AS "className",
                m.c_rte AS "isRte",
                m.c_discount AS "isDiscount",
                COALESCE(m.d_discount, 0) AS "discountPercent"
            FROM tbl_student_m m
            INNER JOIN tbl_student_c c ON m.pk_student_m = c.fk_student_m
            INNER JOIN tbl_class_m cls ON c.fk_classid = cls.pk_class_m
            WHERE m.pk_student_m = $1 
              AND c.fk_sessionid = $2 
              AND c.fk_classid = $3
            LIMIT 1;
        `;

        // 2. TERM FEES QUERY
        const feesQuery = `
            SELECT 

                fsc.pk_feesubcategoryid AS "feesSubCateId",              

                ft.pk_feetype AS "feeTypeId",
                ft.v_feetype AS "frequency",
                fsc.v_feesubcategory AS "feeSubCategory",
                TO_CHAR(ft.dt_startdate, 'DD/MM/YYYY') || ' - ' || TO_CHAR(ft.dt_enddate, 'DD/MM/YYYY') AS "period",
                ft.d_payamount AS "basePayAmount",
                COALESCE(ft.d_rteamount, 0) AS "rteAmount",
                COALESCE(tfc.d_paidamt, 0) AS "paidAmt"
            FROM tbl_feeallocation_m fa
            INNER JOIN tbl_feesubcategory_m fsc ON fa.fk_feesubcategoryid = fsc.pk_feesubcategoryid
            INNER JOIN tbl_feetype_c ft ON fsc.pk_feesubcategoryid = ft.fk_feesubcategory
            LEFT JOIN tbl_termfeescollection tfc 
                   ON ft.pk_feetype = tfc.fk_feestypeid 
                  AND tfc.fk_studentid = $1 
                  AND tfc.fk_academicid = $2
            WHERE fa."fk_classId" = $3 
              AND fa.bi_academicyear = $2
            ORDER BY ft.dt_startdate ASC;
        `;

        // 3. PAYMENT HISTORY QUERY
        const historyQuery = `
            SELECT 
                TRIM(m.v_s_fname || ' ' || COALESCE(m.v_s_lname, '')) AS "studentName",
                cls.v_classname AS "className",
                dfc.d_paidamt AS "paidAmt",
                dfc.v_paymentmode AS "paymentMode",
                TO_CHAR(dfc.dt_date, 'DD/MM/YYYY') AS "paymentDate"
            FROM tbl_dailyfeescollectionnew dfc
            INNER JOIN tbl_student_m m ON dfc.fk_studentid = m.pk_student_m
            INNER JOIN tbl_class_m cls ON dfc.fk_classid = cls.pk_class_m
            WHERE dfc.fk_studentid = $1 
              AND dfc.fk_academicyear = $2
              AND dfc.b_isdelete = FALSE
            ORDER BY dfc.pk_dailyfeescollection DESC;
        `;

        // 🔥 OPTIMIZATION CORE: Run all 3 queries IN PARALLEL
        // Isse total execution time sirf us query jitna lagega jo sabse badi hai, na ki teeno ka total!
        const [studentRes, feesRes, historyRes] = await Promise.all([
            client.query(studentQuery, [studentId, sessionId, classId]),
            client.query(feesQuery, [studentId, sessionId, classId]),
            client.query(historyQuery, [studentId, sessionId])
        ]);

        if (studentRes.rows.length === 0) {
            throw new Error("Student not found for the selected session and class.");
        }

        const studentData = studentRes.rows[0];
        const isRte = (studentData.isRte === true || studentData.isRte === 'TRUE');
        const isDiscount = (studentData.isDiscount === true || studentData.isDiscount === 'TRUE');
        const discountPercent = parseFloat(studentData.discountPercent);

        let totalFees = 0;
        let totalPaid = 0;

        // Fast JS mapping for logic
        const feesInfo = feesRes.rows.map(row => {
            let payableAmt = parseFloat(row.basePayAmount);

            // Conditional Logic for RTE and Discount
            if (isRte) {
                payableAmt = parseFloat(row.rteAmount);
            } else if (isDiscount) {
                payableAmt -= (payableAmt * discountPercent) / 100;
            }

            const paidAmt = parseFloat(row.paidAmt);
            const balanceAmt = payableAmt - paidAmt;

            totalFees += payableAmt;
            totalPaid += paidAmt;

            return {
                feesSubCateId: row.feesSubCateId, // 👉 Yahan add karein
                feesTypeId: row.feeTypeId,
                frequency: row.frequency,
                status: balanceAmt <= 0 ? 'Paid' : (paidAmt > 0 ? 'Partial' : 'Unpaid'),
                feeSubCategory: row.feeSubCategory,
                period: row.period,
                paymentAmount: payableAmt.toFixed(2),
                paidAmt: paidAmt.toFixed(2),
                balance: balanceAmt.toFixed(2)
            };
        });

        // 4. RETURN DATA
        return {
            studentDetails: {
                admissionNo: studentData.admissionNo,
                studentName: studentData.studentName,
                className: studentData.className,
                totalFees: totalFees.toFixed(2),
                totalPaid: totalPaid.toFixed(2),
                balance: (totalFees - totalPaid).toFixed(2),
                chargeMessage: ""
            },
            feesInfo: feesInfo,
            paymentHistory: historyRes.rows
        };

    } catch (error) {
        console.error("Repository Error (getStudentFeesDetails):", error);
        throw error;
    } finally {
        client.release();
    }
};

const saveFeesPayment = async (termFeesList, dailyCreditRecord) => {
    const client = await pool.connect();

    try {
        // Start Database Transaction
        await client.query('BEGIN');

        // 1. Insert into tbl_termfeescollection (Replaces the WHILE loop)
        const termQuery = `
            INSERT INTO tbl_termfeescollection (
                fk_academicid, fk_classid, fk_studentid, fk_createdby, 
                fk_feessubcategoryid, fk_feestypeid, d_paidamt, 
                dt_createdon, dt_paymentdate, v_paymentmode, v_status, 
                v_machinename, v_ipaddress
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, 
                CURRENT_TIMESTAMP, CURRENT_DATE, $8, $9, $10, $11
            )
        `;

        for (const fee of termFeesList) {
            const termValues = [
                fee.academicYear,
                fee.classId,
                fee.studentId,
                fee.userId,
                fee.feesSubCateId,
                fee.feesTypeId,
                fee.paidAmt,
                fee.paymentMode,
                fee.feesStatus,
                fee.machineName,
                fee.ipAddress
            ];
            await client.query(termQuery, termValues);
        }

        // 2. Insert into tbl_dailyfeescollectionnew
        const dailyQuery = `
            INSERT INTO tbl_dailyfeescollectionnew (
                fk_academicyear, fk_studentid, fk_classid, fk_userid, d_paidamt,
                v_paymentmode, v_status, dt_date, dt_createdon, 
                v_machinename, v_ipaddress, v_remarks
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, 
                CURRENT_DATE, CURRENT_TIMESTAMP, $8, $9, $10
            ) RETURNING pk_dailyfeescollection;
        `;

        const dailyValues = [
            dailyCreditRecord.academicYear,
            dailyCreditRecord.studentId,
            dailyCreditRecord.classId,
            dailyCreditRecord.userId,
            dailyCreditRecord.paidAmt,
            dailyCreditRecord.paymentMode,
            dailyCreditRecord.feesStatus,
            dailyCreditRecord.machineName,
            dailyCreditRecord.ipAddress,
            dailyCreditRecord.remark
        ];

        const dailyRes = await client.query(dailyQuery, dailyValues);

        // Commit Transaction
        await client.query('COMMIT');

        return {
            success: true,
            dailyCollectionId: dailyRes.rows[0].pk_dailyfeescollection
        };

    } catch (error) {
        // Rollback on any error
        await client.query('ROLLBACK');
        console.error("Transaction Error in saveFeesPayment:", error);
        throw error;
    } finally {
        client.release();
    }
};


// ======================================================
// GET FEES CATEGORY LIST
// Matches real table: tbl_feescategory
// ======================================================
const getFeesCategoryList = async () => {
    const query = `
        SELECT
            pk_feescategoryid AS "feesCatId",
            v_feescategory AS "feesCatName",
            v_description AS "description"
        FROM tbl_feescategory
        ORDER BY v_feescategory
    `;

    const result = await pool.query(query);
    return result.rows;
};


// ======================================================
// SAVE / UPDATE FEES CATEGORY
// feesCatId = 0 -> INSERT, otherwise -> UPDATE
// ======================================================

const saveFeesCategory = async (feesCatId, feesCatName, fkUserId, description = null) => {

    if (!feesCatId || Number(feesCatId) === 0) {
        const insertQuery = `
            INSERT INTO tbl_feescategory (
                v_feescategory,
                v_description,
                fk_userid,
                dt_createdon
            )
            VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
            RETURNING pk_feescategoryid AS "feesCatId"
        `;
        const result = await pool.query(insertQuery, [feesCatName, description, fkUserId]);
        return result.rows[0];
    }

    const updateQuery = `
        UPDATE tbl_feescategory
        SET
            v_feescategory = $1,
            v_description = $2,
            fk_userid = $3,
            dt_updatedon = CURRENT_TIMESTAMP
        WHERE pk_feescategoryid = $4
        RETURNING pk_feescategoryid AS "feesCatId"
    `;
    const result = await pool.query(updateQuery, [feesCatName, description, fkUserId, feesCatId]);

    if (result.rows.length === 0) {
        throw new Error("Fees category not found.");
    }

    return result.rows[0];
};


// ======================================================
// DELETE FEES CATEGORY (Hard Delete — no soft-delete columns exist on this table)
// ======================================================

const deleteFeesCategory = async (feesCatId) => {
    const query = `
        DELETE FROM tbl_feescategory
        WHERE pk_feescategoryid = $1
        RETURNING pk_feescategoryid AS "feesCatId"
    `;

    const result = await pool.query(query, [feesCatId]);

    if (result.rows.length === 0) {
        throw new Error("Fees category not found.");
    }

    return result.rows[0];
};


// ======================================================
// FEE SUB CATEGORY
// Matches real schema: tbl_feesubcategory_m (master)
//                     + tbl_feetype_c (fee type periods, child)
//                     + tbl_feediscount_c (per-category discounts, child)
//
// NOTE: The current frontend form only captures ONE fee type
// (no date range) and a Yes/No discount toggle with no student
// category selection — so this implementation writes exactly one
// tbl_feetype_c row per save, and does NOT write to
// tbl_feediscount_c yet (the form has no UI to pick a student
// category + discount amount). "discount" in the list query is a
// computed indicator based on whether any discount rows exist for
// that sub-category — it will show "No" until that feature is
// built out.
// ======================================================


// GET LIST (joined with category name + first fee type row)
const getFeeSubCategories = async () => {
    const query = `
        SELECT
            m.pk_feesubcategoryid AS "subCategoryId",
            m.fk_feecategoryid AS "categoryId",
            fc.v_feescategory AS "categoryName",
            m.v_feesubcategory AS "subCategoryName",
            m.d_totalamount AS "totalAmount",
            m.d_rteamount AS "rteAmount",
            CASE
                WHEN EXISTS (
                    SELECT 1 FROM tbl_feediscount_c fd
                    WHERE fd.fk_feesubcategoryid = m.pk_feesubcategoryid
                ) THEN 'Yes' ELSE 'No'
            END AS "discount",
            ft.v_feetype AS "feesType"
        FROM tbl_feesubcategory_m m
        INNER JOIN tbl_feescategory fc
            ON m.fk_feecategoryid = fc.pk_feescategoryid
        LEFT JOIN LATERAL (
            SELECT v_feetype
            FROM tbl_feetype_c
            WHERE fk_feesubcategory = m.pk_feesubcategoryid
            ORDER BY pk_feetype
            LIMIT 1
        ) ft ON true
        ORDER BY fc.v_feescategory, m.v_feesubcategory
    `;

    const result = await pool.query(query);
    return result.rows;
};


// CREATE (master + one fee type row, in a transaction)
const createFeeSubCategory = async (data) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const masterQuery = `
            INSERT INTO tbl_feesubcategory_m (
                fk_userid,
                fk_feecategoryid,
                v_feesubcategory,
                d_totalamount,
                d_rteamount,
                dt_createdate,
                fk_roleid
            )
            VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, $6)
            RETURNING pk_feesubcategoryid AS "subCategoryId"
        `;

        const masterValues = [
            data.fkUserId,
            data.feeCategory,
            data.feeSubCategory,
            data.feeAmount,
            data.rteFeeAmount || 0,
            data.fkRoleId || null
        ];

        const masterResult = await client.query(masterQuery, masterValues);
        const newId = masterResult.rows[0].subCategoryId;

        const feeTypeQuery = `
            INSERT INTO tbl_feetype_c (
                fk_feesubcategory,
                v_feetype,
                d_payamount,
                d_rteamount,
                dt_createdate
            )
            VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
        `;

        await client.query(feeTypeQuery, [
            newId,
            data.feesType,
            data.feeAmount,
            data.rteFeeAmount || 0
        ]);

        await client.query("COMMIT");
        return { subCategoryId: newId };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


// UPDATE (master + replace fee type row, in a transaction)
const updateFeeSubCategory = async (id, data) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const masterQuery = `
            UPDATE tbl_feesubcategory_m
            SET
                fk_userid = $1,
                fk_feecategoryid = $2,
                v_feesubcategory = $3,
                d_totalamount = $4,
                d_rteamount = $5,
                dt_modifydate = CURRENT_TIMESTAMP,
                fk_roleid = $6
            WHERE pk_feesubcategoryid = $7
            RETURNING pk_feesubcategoryid AS "subCategoryId"
        `;

        const masterValues = [
            data.fkUserId,
            data.feeCategory,
            data.feeSubCategory,
            data.feeAmount,
            data.rteFeeAmount || 0,
            data.fkRoleId || null,
            id
        ];

        const masterResult = await client.query(masterQuery, masterValues);

        if (masterResult.rows.length === 0) {
            throw new Error("Fee sub category not found.");
        }

        // Simplest faithful update for a single-fee-type form:
        // replace the existing fee type row(s) rather than trying
        // to match/patch individual periods (the UI has no concept
        // of multiple periods yet).
        await client.query(
            `DELETE FROM tbl_feetype_c WHERE fk_feesubcategory = $1`,
            [id]
        );

        await client.query(
            `INSERT INTO tbl_feetype_c (
                fk_feesubcategory, v_feetype, d_payamount, d_rteamount, dt_createdate
            ) VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
            [id, data.feesType, data.feeAmount, data.rteFeeAmount || 0]
        );

        await client.query("COMMIT");
        return { subCategoryId: id };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


// DELETE
// tbl_feetype_c and tbl_feediscount_c both have ON DELETE CASCADE,
// so deleting the master row cleans up both child tables automatically.
const deleteFeeSubCategory = async (id) => {
    const query = `
        DELETE FROM tbl_feesubcategory_m
        WHERE pk_feesubcategoryid = $1
        RETURNING pk_feesubcategoryid AS "subCategoryId"
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
        throw new Error("Fee sub category not found.");
    }

    return result.rows[0];
};

const getAllocatedFees = async () => {
    const query = `
        SELECT DISTINCT
            fa.pk_feeallocationid AS "allocationId",
            fsc.pk_feesubcategoryid AS "subCategoryId",
            CONCAT( ses.dt_startyear, ' - ', ses.dt_endyear  ) AS "academicYear",
            cls.v_classname AS "className",
            fc.v_feescategory AS "feeCategory",
            fsc.v_feesubcategory AS "feeSubCategory",
            fsc.d_totalamount AS "totalAmount",
            fsc.d_rteamount AS "rteAmount"
        FROM tbl_feeallocation_m fa
        INNER JOIN tbl_session_m ses
            ON fa.bi_academicyear = ses.pk_session_m
        INNER JOIN tbl_class_m cls
            ON fa."fk_classId" = cls.pk_class_m
        INNER JOIN tbl_feesubcategory_m fsc
            ON fa.fk_feesubcategoryid = fsc.pk_feesubcategoryid
        INNER JOIN tbl_feescategory fc
            ON fsc.fk_feecategoryid = fc.pk_feescategoryid
        WHERE fa.bi_academicyear = (
            SELECT pk_session_m
            FROM tbl_session_m
            WHERE c_status = TRUE
            LIMIT 1
        )
        ORDER BY cls.v_classname ASC `;
    try {
        const result = await pool.query(query);
        return result.rows;
    } catch (error) {
        console.error(
            "Get Allocated Fees Repository Error:",
            error
        );
        throw error;
    }
};


const getFeeTerms = async (subCategoryId) => {

    const query = `
        SELECT
            pk_feetype AS "feeTypeId",
            v_feetype AS "term",
            d_payamount AS "termFees",
            d_rteamount AS "rteTermFees"

        FROM tbl_feetype_c

        WHERE fk_feesubcategory = $1

        ORDER BY pk_feetype
    `;

    try {

        const result = await pool.query(
            query,
            [subCategoryId]
        );

        return result.rows;

    } catch (error) {

        console.error(
            "Get Fee Terms Repository Error:",
            error
        );

        throw error;
    }
};

const saveFeeAllocation = async (feeSubCategoryId, academicYear, feesFor, courseIds, fkUserId, fkRoleId) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Duplicate check — matches the original EXISTS guard
        const dupCheck = await client.query(
            `SELECT pk_feeallocationid FROM tbl_feeallocation_m
             WHERE fk_feesubcategoryid = $1 AND bi_academicyear = $2
             LIMIT 1`,
            [feeSubCategoryId, academicYear]
        );

        if (dupCheck.rows.length > 0) {
            await client.query("ROLLBACK");
            throw new Error("DUPLICATE_ALLOCATION");
        }

        const insertQuery = `
            INSERT INTO tbl_feeallocation_m (
                fk_userid,
                fk_roleid,
                dt_createdon,
                fk_feesubcategoryid,
                bi_academicyear,
                bi_feesfor,
                "fk_classId"
            )
            VALUES ($1, $2, CURRENT_TIMESTAMP, $3, $4, $5, $6)
            RETURNING pk_feeallocationid AS "allocationId"
        `;

        const insertedRows = [];
        for (const classId of courseIds) {
            const result = await client.query(insertQuery, [
                fkUserId,
                fkRoleId,
                feeSubCategoryId,
                academicYear,
                feesFor,
                classId
            ]);
            insertedRows.push(result.rows[0]);
        }

        await client.query("COMMIT");
        return insertedRows;

    } catch (error) {
        if (error.message !== "DUPLICATE_ALLOCATION") {
            await client.query("ROLLBACK");
        }
        throw error;
    } finally {
        client.release();
    }
};

// ======================================================
//  Additional FEES CATEGORY 
// ======================================================

const getAddFeesCategoryList = async () => {
    const query = `
        SELECT
            pk_addfeescate_m AS "feesCatId",
            v_feescatename AS "feesCatName"
        FROM tbl_additionalfeescategory
        ORDER BY v_feescatename
    `;

    const result = await pool.query(query);
    return result.rows;
};


const saveAddFeesCategory = async (feesCatId, feesCatName, fkUserId) => {

    // Agar ID 0 ya null hai, toh Naya Record (INSERT)
    if (!feesCatId || Number(feesCatId) === 0) {
        const insertQuery = `
            INSERT INTO tbl_additionalfeescategory (
                v_feescatename,
                fk_userid,
                dt_createon
            )
            VALUES ($1, $2, CURRENT_TIMESTAMP)
            RETURNING pk_addfeescate_m AS "feesCatId"
        `;
        const result = await pool.query(insertQuery, [feesCatName, fkUserId]);
        return result.rows[0];
    }

    // Agar ID maujood hai, toh Purana Record Update (UPDATE)
    const updateQuery = `
        UPDATE tbl_additionalfeescategory
        SET
            v_feescatename = $1,
            fk_userid = $2,
            dt_updateon = CURRENT_TIMESTAMP
        WHERE pk_addfeescate_m = $3
        RETURNING pk_addfeescate_m AS "feesCatId"
    `;
    const result = await pool.query(updateQuery, [feesCatName, fkUserId, feesCatId]);

    if (result.rows.length === 0) {
        throw new Error("Additional fees category not found.");
    }

    return result.rows[0];
};

const deleteAddFeesCategory = async (feesCatId) => {
    const query = `
        DELETE FROM tbl_additionalfeescategory
        WHERE pk_addfeescate_m = $1
        RETURNING pk_addfeescate_m AS "feesCatId"
    `;

    const result = await pool.query(query, [feesCatId]);

    if (result.rows.length === 0) {
        throw new Error("Additional fees category not found.");
    }

    return result.rows[0];
};

// ======================================================
// ADDITIONAL FEES MASTER
// ======================================================

const saveAdditionalFeesMaster = async (data) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 👇 Changed table name to tbl_addaditionalfees here
        const insertQuery = `
            INSERT INTO tbl_addaditionalfees (
                fk_session_m,
                fk_feeshead_m,
                fk_userid,
                fk_class_m,
                d_fees,
                dt_createdon
            )
            VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
            RETURNING pk_addaditionalfees_m AS "additionalFeesId"
        `;

        const insertedRows = [];

        // Loop through the classes and insert them one by one
        for (const row of data.feesData) {
            const result = await client.query(insertQuery, [
                data.fk_session_m,
                data.fk_feeshead_m,
                data.fk_userid,
                row.fk_class_m,
                row.d_fees
            ]);
            insertedRows.push(result.rows[0]);
        }

        await client.query("COMMIT");
        return insertedRows;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

// ======================================================
// GET STUDENT LIST FOR ADDITIONAL FEES PAYMENT
// ======================================================

const getAddFeesStudentList = async (sessionId, classId, categoryId) => {
    const query = `
        SELECT 
            sm.pk_student_m AS "studentId",
            sm.v_admissionno AS "admissionNo",
            TRIM(sm.v_s_fname || ' ' || COALESCE(sm.v_s_mname, '') || ' ' || COALESCE(sm.v_s_lname, '')) AS "name",
            cls.v_classname AS "className",
            fc.v_feescatename AS "category",
            COALESCE(aaf.d_fees, 0) AS "payable",
            COALESCE(paid_data.total_paid, 0) AS "paid",
            (COALESCE(aaf.d_fees, 0) - COALESCE(paid_data.total_paid, 0)) AS "balance",
            
            -- Dynamic Report Status Logic (Paid, Balance, UnPaid)
            CASE 
                WHEN COALESCE(paid_data.total_paid, 0) = 0 THEN 'UnPaid'
                WHEN COALESCE(paid_data.total_paid, 0) > 0 AND (COALESCE(aaf.d_fees, 0) - COALESCE(paid_data.total_paid, 0)) > 0 THEN 'Balance'
                ELSE 'Paid'
            END AS "report"

        FROM tbl_student_m sm
        INNER JOIN tbl_student_c sc ON sm.pk_student_m = sc.fk_student_m
        INNER JOIN tbl_class_m cls ON cls.pk_class_m = sc.fk_classid
        
        -- Master Fees table se payable amount nikalne ke liye
        LEFT JOIN tbl_addaditionalfees aaf 
            ON aaf.fk_class_m = sc.fk_classid 
            AND aaf.fk_session_m = sc.fk_sessionid 
            AND aaf.fk_feeshead_m = $3
            
        -- Category ka naam dikhane ke liye
        LEFT JOIN tbl_additionalfeescategory fc 
            ON fc.pk_addfeescate_m = $3
            
        -- Paid fees ka total nikalne ke liye (Installments ko handle karne ke liye)
        LEFT JOIN (
            SELECT fk_studentid, SUM(d_paidfees) as total_paid
            FROM tbl_addfeespaid
            WHERE fk_sessionid = $1 AND fk_additionalfeesid = $3
            GROUP BY fk_studentid
        ) paid_data ON paid_data.fk_studentid = sm.pk_student_m         
       
        WHERE sm.c_status = 'TRUE' 
          AND sm.b_tc = FALSE
          AND sc.b_currentclass = TRUE
          AND sc.fk_sessionid = $1 
          AND sc.fk_classid = $2
          
        ORDER BY "name" ASC;
    `;

    try {
        const result = await pool.query(query, [sessionId, classId, categoryId]);
        return result.rows;
    } catch (error) {
        console.error("Error fetching Additional Fees Student List:", error);
        throw error;
    }
};

//===============
const saveAddFeesPayment = async (data) => {
    const query = `
INSERT INTO tbl_addfeespaid (
fk_sessionid, fk_classid, fk_additionalfeesid, fk_studentid,
d_paidfees, v_paymode, fk_userid
) VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING pk_addfeespaid_m AS "paymentId"`;
    const values = [
        data.fk_sessionid,
        data.fk_classid,
        data.fk_additionalfeesid,
        data.fk_studentid,
        data.d_paidfees,
        data.v_paymode,
        data.fk_userid || 1 // Replace 1 with dynamic user ID later
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
};

// ======================================================
// CHQ BOUNCE CHARGE REPOSITORY
// ======================================================
const getAllCharges = async () => {
    const query = `
        SELECT 
            Pk_BounceCharge_M AS id, 
            D_BCharge AS "chargeAmount", 
            C_Status AS status 
        FROM Tbl_BounceCharge 
        WHERE b_isdelete = false 
        ORDER BY Pk_BounceCharge_M DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

const getChargeById = async (id) => {
    const query = `
        SELECT 
            Pk_BounceCharge_M AS id, 
            D_BCharge AS "chargeAmount", 
            C_Status AS status 
        FROM Tbl_BounceCharge 
        WHERE Pk_BounceCharge_M = $1 AND b_isdelete = false
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

const createCharge = async (chargeData) => {
    const { chargeAmount, status, fkUserId } = chargeData;
    const query = `
        INSERT INTO Tbl_BounceCharge 
        (D_BCharge, C_Status, Fk_UserID, b_isdelete, Dt_CreatedOn) 
        VALUES ($1, $2, $3, false, CURRENT_TIMESTAMP) 
        RETURNING Pk_BounceCharge_M AS id
    `;
    const result = await pool.query(query, [chargeAmount, status, fkUserId]);
    return result.rows[0];
};

const updateCharge = async (id, chargeData) => {
    const { chargeAmount, status, fkUserId } = chargeData;
    const query = `
        UPDATE Tbl_BounceCharge 
        SET 
            D_BCharge = $1, 
            C_Status = $2, 
            Fk_UserID = $3, 
            Dt_UpdatedOn = CURRENT_TIMESTAMP
        WHERE Pk_BounceCharge_M = $4 AND b_isdelete = false
        RETURNING Pk_BounceCharge_M AS id
    `;
    const result = await pool.query(query, [chargeAmount, status, fkUserId, id]);
    return result.rows[0];
};

const deleteCharge = async (id, fkUserId) => {
    const query = `
        UPDATE Tbl_BounceCharge 
        SET 
            b_isdelete = true, 
            Fk_UserID = $1, 
            Dt_UpdatedOn = CURRENT_TIMESTAMP 
        WHERE Pk_BounceCharge_M = $2 
        RETURNING Pk_BounceCharge_M AS id
    `;
    const result = await pool.query(query, [fkUserId, id]);
    return result.rows[0];
};

// ======================================================
// EXPORT
// ======================================================

module.exports = {
    getStudentFeesDetails,
    getStudentDropdownByClass,
    saveFeesPayment,
    getFeesCategoryList,
    saveFeesCategory,
    deleteFeesCategory,
    getFeeSubCategories,
    createFeeSubCategory,
    updateFeeSubCategory,
    deleteFeeSubCategory,
    getAllocatedFees,
    getFeeTerms,
    saveFeeAllocation,
    getAddFeesCategoryList,
    saveAddFeesCategory,
    deleteAddFeesCategory,
    saveAdditionalFeesMaster,
    getAddFeesStudentList,
    saveAddFeesPayment,
    getAllCharges,
    getChargeById,
    createCharge,
    updateCharge,
    deleteCharge

};

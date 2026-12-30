const pool = require("../../config/db");

// 1. Search students by name, admission no, or registration no
const searchStudentsByName = async (searchTerm) => {
    const query = `
        SELECT
            s.pk_student_m AS "studentId",
            s.v_admissionno AS "admissionNo",
            s.v_registrationno AS "registrationNo",
            TRIM(CONCAT_WS(' ', NULLIF(s.v_s_fname, ''), NULLIF(s.v_s_mname, ''), NULLIF(s.v_s_lname, ''))) AS "studentName",
            TRIM(CONCAT_WS(' ', NULLIF(s.v_f_fname, ''), NULLIF(s.v_f_lname, ''))) AS "fatherName",
            TRIM(CONCAT_WS(' ', NULLIF(s.v_m_fname, ''), NULLIF(s.v_m_lname, ''))) AS "motherName",
            COALESCE(NULLIF(s.v_contactno, ''), s.v_f_mobileno, s.v_m_mobileno, '') AS "mobileNo",
            TO_CHAR(s.dt_birthdate, 'DD/MM/YYYY') AS "dob"
        FROM public.tbl_student_m s
        WHERE COALESCE(s.b_isdelete, false) = false
          AND (
              CONCAT_WS(' ', s.v_s_fname, s.v_s_mname, s.v_s_lname) ILIKE $1
              OR s.v_admissionno ILIKE $1
              OR s.v_registrationno ILIKE $1
          )
        ORDER BY s.v_s_fname ASC, s.v_s_lname ASC
        LIMIT 20;
    `;
    const result = await pool.query(query, [`%${(searchTerm || "").trim()}%`]);
    return result.rows;
};

// 2. Get full student history across all sessions (Pre-Nursery to Class 10)
const getStudentFullHistory = async (studentId) => {
    const profileQuery = `
    SELECT
        -- Identity & Admission
        s.pk_student_m AS "studentId",
        s.v_registrationno AS "registrationNo",
        s.v_admissionno AS "admissionNo",
        s.v_admissiontype AS "admissionType",
        s.v_cardno AS "cardNo",
        s.v_altcardno AS "altCardNo",
        TO_CHAR(s.dt_doj, 'DD/MM/YYYY') AS "doj",
        s.c_status AS "status",
        s.c_rte AS "rte",
        s.b_tc AS "isTcIssued",
        s.v_tcno AS "tcNo",
        TO_CHAR(s.dt_tcdate, 'DD/MM/YYYY') AS "tcDate",
        s.v_prev_tc AS "prevTc",

        -- Personal Details
        s.v_s_salutation AS "salutation",
        s.v_s_fname AS "firstName",
        s.v_s_mname AS "middleName",
        s.v_s_lname AS "lastName",
        TRIM(CONCAT_WS(' ', NULLIF(s.v_s_salutation, ''), NULLIF(s.v_s_fname, ''), NULLIF(s.v_s_mname, ''), NULLIF(s.v_s_lname, ''))) AS "studentName",
        s.v_s_gender AS "gender",
        s.v_s_marital_status AS "maritalStatus",
        s.v_s_bloodgroup AS "bloodGroup",
        TO_CHAR(s.dt_birthdate, 'DD/MM/YYYY') AS "dob",
        s.v_placeofbirth AS "placeOfBirth",
        s.v_aadhar AS "aadhar",
        s.v_mother_tongue AS "motherTongue",
        s.v_subcast AS "subCast",
        s.fk_religionid AS "religionId",
        s.fk_category_m AS "categoryId",
        s.fk_castid AS "castId",
        s.fk_houseid AS "houseId",

        -- Contact & Address
        s.v_email AS "email",
        s.v_contactno AS "contactNo",
        s.v_alternateno AS "alternateNo",
        s.v_address1 AS "address1",
        s.v_pincode1 AS "pincode1",
        s.fk_cityid_1 AS "cityId1",
        s.v_address2 AS "address2",
        s.v_pincode2 AS "pincode2",
        s.fk_cityid_2 AS "cityId2",

        -- Father Details
        TRIM(CONCAT_WS(' ', NULLIF(s.v_f_fname, ''), NULLIF(s.v_f_lname, ''))) AS "fatherName",
        s.v_f_job_title AS "fatherJobTitle",
        s.c_f_jobtype AS "fatherJobType",
        s.v_f_job_company AS "fatherJobCompany",
        s.v_f_qualification AS "fatherQualification",
        s.v_f_email AS "fatherEmail",
        s.v_f_mobileno AS "fatherMobile",
        s.v_f_officeno AS "fatherOfficeNo",
        s.v_f_homephoneno AS "fatherHomeNo",
        s.v_f_aadhar AS "fatherAadhar",

        -- Mother Details
        TRIM(CONCAT_WS(' ', NULLIF(s.v_m_fname, ''), NULLIF(s.v_m_lname, ''))) AS "motherName",
        s.v_m_job_title AS "motherJobTitle",
        s.c_m_jobtype AS "motherJobType",
        s.v_m_job_company AS "motherJobCompany",
        s.v_m_qualification AS "motherQualification",
        s.v_m_email AS "motherEmail",
        s.v_m_mobileno AS "motherMobile",
        s.v_m_officeno AS "motherOfficeNo",
        s.v_m_homephoneno AS "motherHomeNo",
        s.v_m_aadhar AS "motherAadhar",

        -- Guardian Details
        TRIM(CONCAT_WS(' ', NULLIF(s.v_g_fname, ''), NULLIF(s.v_g_lname, ''))) AS "guardianName",
        s.v_g_job_title AS "guardianJobTitle",
        s.c_g_jobtype AS "guardianJobType",
        s.v_g_job_company AS "guardianJobCompany",
        s.v_g_qualification AS "guardianQualification",
        s.v_g_email AS "guardianEmail",
        s.v_g_mobileno AS "guardianMobile",
        s.v_g_officeno AS "guardianOfficeNo",
        s.v_g_homephoneno AS "guardianHomeNo",

        -- Admission Fees, Discount & Remarks
        s.d_admissionfees AS "admissionFees",
        s.v_feesreceiptno AS "feesReceiptNo",
        s.v_feesremark AS "feesRemark",
        s.c_discount AS "hasDiscount",
        s.d_discount AS "discount",
        s.v_remark AS "remark",

        -- Documents
        s.v_student_photo AS "studentPhoto",
        s.v_cast_cert AS "castCert",
        s.v_birth_cert AS "birthCert",
        s.v_optional_doc AS "optionalDoc"
    FROM public.tbl_student_m s
    WHERE s.pk_student_m = $1
      AND COALESCE(s.b_isdelete, false) = false;
`;

    const academicHistoryQuery = `
    SELECT DISTINCT ON (e.fk_sessionid)
        e.fk_sessionid AS "sessionId",
        e.fk_classid AS "classId",
        CASE
            WHEN ses.dt_startyear IS NOT NULL AND ses.dt_endyear IS NOT NULL
                THEN EXTRACT(YEAR FROM ses.dt_startyear)::text || '-' || EXTRACT(YEAR FROM ses.dt_endyear)::text
            ELSE COALESCE(ses.v_remark, CAST(e.fk_sessionid AS VARCHAR))
        END AS "sessionName",
        COALESCE(c.v_classname, '') AS "className",
        COALESCE(sec.v_sectionname, '') AS "sectionName",
        COALESCE(e.v_rollno, '') AS "rollNo",
        CASE
            WHEN e.b_currentclass = true THEN 'Current'
            ELSE 'Promoted'
        END AS "status",
        COALESCE(fee_term.total_term, 0)::float8
            + COALESCE(fee_trans.total_trans, 0)::float8
            + COALESCE(fee_add.total_add, 0)::float8 AS "totalFees",
        COALESCE(fee_term_paid.paid_term, 0)::float8
            + COALESCE(fee_trans_paid.paid_trans, 0)::float8
            + COALESCE(fee_add.paid_add, 0)::float8 AS "feesPaid",
        GREATEST(
            (COALESCE(fee_term.total_term, 0) + COALESCE(fee_trans.total_trans, 0) + COALESCE(fee_add.total_add, 0))
            - (COALESCE(fee_term_paid.paid_term, 0) + COALESCE(fee_trans_paid.paid_trans, 0) + COALESCE(fee_add.paid_add, 0)),
            0
        )::float8 AS "feesDue",
        COALESCE(NULLIF(att_prim.present_days, 0), att_pre.present_days, 0)::float8 AS "presentDays",
        COALESCE(NULLIF(att_prim.working_days, 0), att_pre.working_days, 0)::float8 AS "totalWorkingDays",
        (
            EXISTS (
                SELECT 1 FROM public."Tbl_StdTermMarksVtoVIII" m
                WHERE m."Fk_StudentID" = e.fk_student_m
                  AND m."Fk_SessionID" = e.fk_sessionid
                  AND m."Fk_ClassID" = e.fk_classid
                  AND LOWER(REPLACE(REPLACE(TRIM(COALESCE(m."V_Term", '')), ' ', ''), '-', '')) IN ('term1', 'termi', 't1', 'i', '1')
            ) OR EXISTS (
                SELECT 1 FROM public."Tbl_StudentMarks" pm
                WHERE pm."Fk_StudentID" = e.fk_student_m
                  AND pm."Fk_SessionID" = e.fk_sessionid
                  AND pm."Fk_ClassID" = e.fk_classid
                  AND UPPER(TRIM(COALESCE(pm."V_Term1", ''))) NOT IN ('', 'NULL')
            )
        ) AS "hasTerm1",
        (
            EXISTS (
                SELECT 1 FROM public."Tbl_StdTermMarksVtoVIII" m
                WHERE m."Fk_StudentID" = e.fk_student_m
                  AND m."Fk_SessionID" = e.fk_sessionid
                  AND m."Fk_ClassID" = e.fk_classid
                  AND LOWER(REPLACE(REPLACE(TRIM(COALESCE(m."V_Term", '')), ' ', ''), '-', '')) IN ('term2', 'termii', 't2', 'ii', '2')
            ) OR EXISTS (
                SELECT 1 FROM public."Tbl_StudentMarks" pm
                WHERE pm."Fk_StudentID" = e.fk_student_m
                  AND pm."Fk_SessionID" = e.fk_sessionid
                  AND pm."Fk_ClassID" = e.fk_classid
                  AND UPPER(TRIM(COALESCE(pm."V_Term2", ''))) NOT IN ('', 'NULL')
            )
        ) AS "hasTerm2"
    FROM public.tbl_student_c e
    LEFT JOIN public.tbl_student_m sm ON e.fk_student_m = sm.pk_student_m
    LEFT JOIN public.tbl_session_m ses ON e.fk_sessionid = ses.pk_session_m
    LEFT JOIN public.tbl_class_m c ON e.fk_classid = c.pk_class_m
    LEFT JOIN public.tbl_section_m sec ON e.fk_sectionid = sec.pk_section_m
    LEFT JOIN LATERAL (
        SELECT
            COALESCE(SUM(
                CASE
                    WHEN sm.c_rte = false THEN COALESCE(ft.d_rteamount, 0)
                    WHEN COALESCE(sm.d_discount, 0) > 0 THEN COALESCE(ft.d_payamount, 0) * (1 - COALESCE(sm.d_discount, 0) / 100.0)
                    ELSE COALESCE(ft.d_payamount, 0)
                END
            ), 0) AS total_term
        FROM public.tbl_feeallocation_m fa
        INNER JOIN public.tbl_feesubcategory_m fsc ON fa.fk_feesubcategoryid = fsc.pk_feesubcategoryid
        INNER JOIN public.tbl_feetype_c ft ON fsc.pk_feesubcategoryid = ft.fk_feesubcategory
        WHERE fa.bi_academicyear = e.fk_sessionid
          AND fa."fk_classId" = e.fk_classid
    ) fee_term ON true
    LEFT JOIN LATERAL (
        SELECT COALESCE(SUM(tfc.d_paidamt), 0) AS paid_term
        FROM public.tbl_termfeescollection tfc
        WHERE tfc.fk_studentid = e.fk_student_m
          AND tfc.fk_academicid = e.fk_sessionid
          AND tfc.fk_classid = e.fk_classid
    ) fee_term_paid ON true
    LEFT JOIN LATERAL (
        SELECT COALESCE(SUM(tfa.d_transamount), 0) AS total_trans
        FROM public.tbl_transfeesallocation tfa
        WHERE tfa.fk_studentid = e.fk_student_m
          AND tfa.fk_sessionid = e.fk_sessionid
    ) fee_trans ON true
    LEFT JOIN LATERAL (
        SELECT COALESCE(SUM(tcoll.d_paidamount), 0) AS paid_trans
        FROM public.tbl_transfeescollection tcoll
        WHERE tcoll.fk_studentid = e.fk_student_m
          AND tcoll.fk_sessionid = e.fk_sessionid
    ) fee_trans_paid ON true
    LEFT JOIN LATERAL (
        SELECT
            COALESCE(SUM(GREATEST(COALESCE(aaf.d_fees, 0), paid_head.paid_amt)), 0) AS total_add,
            COALESCE(SUM(paid_head.paid_amt), 0) AS paid_add
        FROM (
            SELECT
                afp.fk_additionalfeesid,
                SUM(COALESCE(afp.d_paidfees, 0)) AS paid_amt
            FROM public.tbl_addfeespaid afp
            WHERE afp.fk_studentid = e.fk_student_m
              AND afp.fk_sessionid = e.fk_sessionid
              AND afp.fk_classid = e.fk_classid
            GROUP BY afp.fk_additionalfeesid
        ) paid_head
        LEFT JOIN public.tbl_addaditionalfees aaf
            ON aaf.fk_session_m = e.fk_sessionid
           AND aaf.fk_class_m = e.fk_classid
           AND aaf.fk_feeshead_m = paid_head.fk_additionalfeesid
    ) fee_add ON true
    LEFT JOIN LATERAL (
        SELECT
            COALESCE(SUM(
                CASE WHEN stmd."Fk_SubjectID" = 1 THEN
                    (CASE WHEN TRIM(COALESCE(stmd."V_Term1", '')) ~ '^[0-9]+(\.[0-9]+)?$' THEN TRIM(stmd."V_Term1")::numeric ELSE 0 END)
                    + (CASE WHEN TRIM(COALESCE(stmd."V_Term2", '')) ~ '^[0-9]+(\.[0-9]+)?$' THEN TRIM(stmd."V_Term2")::numeric ELSE 0 END)
                ELSE 0 END
            ), 0) AS working_days,
            COALESCE(SUM(
                CASE WHEN stmd."Fk_SubjectID" = 2 THEN
                    (CASE WHEN TRIM(COALESCE(stmd."V_Term1", '')) ~ '^[0-9]+(\.[0-9]+)?$' THEN TRIM(stmd."V_Term1")::numeric ELSE 0 END)
                    + (CASE WHEN TRIM(COALESCE(stmd."V_Term2", '')) ~ '^[0-9]+(\.[0-9]+)?$' THEN TRIM(stmd."V_Term2")::numeric ELSE 0 END)
                ELSE 0 END
            ), 0) AS present_days
        FROM public."Tbl_StdTermMarksDetails" stmd
        WHERE stmd."Fk_StudentID" = e.fk_student_m
          AND stmd."Fk_SessionID" = e.fk_sessionid
          AND stmd."Fk_ClassID" = e.fk_classid
          AND stmd."Fk_SubjectID" IN (1, 2)
    ) att_prim ON true
    LEFT JOIN LATERAL (
        SELECT
            COALESCE(SUM(
                CASE WHEN pm."Fk_SubChild" = 33 THEN
                    CASE
                        WHEN TRIM(COALESCE(pm."V_FinalAgg", '')) ~ '^[0-9]+(\.[0-9]+)?$'
                             AND TRIM(pm."V_FinalAgg")::numeric > 0
                            THEN TRIM(pm."V_FinalAgg")::numeric
                        ELSE
                            (CASE WHEN TRIM(COALESCE(pm."V_Term1", '')) ~ '^[0-9]+(\.[0-9]+)?$' THEN TRIM(pm."V_Term1")::numeric ELSE 0 END)
                            + (CASE WHEN TRIM(COALESCE(pm."V_Term2", '')) ~ '^[0-9]+(\.[0-9]+)?$' THEN TRIM(pm."V_Term2")::numeric ELSE 0 END)
                            + (CASE WHEN TRIM(COALESCE(pm."V_Term3", '')) ~ '^[0-9]+(\.[0-9]+)?$' THEN TRIM(pm."V_Term3")::numeric ELSE 0 END)
                    END
                ELSE 0 END
            ), 0) AS working_days,
            COALESCE(SUM(
                CASE WHEN pm."Fk_SubChild" = 34 THEN
                    CASE
                        WHEN TRIM(COALESCE(pm."V_FinalAgg", '')) ~ '^[0-9]+(\.[0-9]+)?$'
                             AND TRIM(pm."V_FinalAgg")::numeric > 0
                            THEN TRIM(pm."V_FinalAgg")::numeric
                        ELSE
                            (CASE WHEN TRIM(COALESCE(pm."V_Term1", '')) ~ '^[0-9]+(\.[0-9]+)?$' THEN TRIM(pm."V_Term1")::numeric ELSE 0 END)
                            + (CASE WHEN TRIM(COALESCE(pm."V_Term2", '')) ~ '^[0-9]+(\.[0-9]+)?$' THEN TRIM(pm."V_Term2")::numeric ELSE 0 END)
                            + (CASE WHEN TRIM(COALESCE(pm."V_Term3", '')) ~ '^[0-9]+(\.[0-9]+)?$' THEN TRIM(pm."V_Term3")::numeric ELSE 0 END)
                    END
                ELSE 0 END
            ), 0) AS present_days
        FROM public."Tbl_StudentMarks" pm
        WHERE pm."Fk_StudentID" = e.fk_student_m
          AND pm."Fk_SessionID" = e.fk_sessionid
          AND pm."Fk_ClassID" = e.fk_classid
          AND pm."Fk_SubjectHead" = 9
          AND pm."Fk_SubChild" IN (33, 34)
    ) att_pre ON true
    WHERE e.fk_student_m = $1
      AND COALESCE(e.b_isdelete, false) = false
    ORDER BY
        e.fk_sessionid ASC,
        e.b_currentclass DESC NULLS LAST,
        e.pk_student_c DESC;
`;

    const [profileRes, historyRes] = await Promise.all([
        pool.query(profileQuery, [studentId]),
        pool.query(academicHistoryQuery, [studentId])
    ]);

    return {
        profile: profileRes.rows[0] || null,
        history: historyRes.rows
    };
};

// 3. Get Term Result Details (Pre-Nursery to KG2 OR Class 1 to 10)
const getTermResultDetails = async (studentId, sessionId, classId, term) => {
    const normalizedTerm = term ? String(term).trim() : "";

    const classRes = await pool.query(
        `SELECT v_classname FROM public.tbl_class_m WHERE pk_class_m = $1`,
        [classId]
    );
    const className = (classRes.rows[0]?.v_classname || "").trim().toLowerCase();

    const isPrePrimary =
        className.includes("pre") ||
        className.includes("nur") ||
        className.includes("kg") ||
        className.includes("play") ||
        className.includes("pp");

    const fetchPrePrimary = async () => {
        const marksQuery = `
            SELECT
                sm.pk_student_m AS "studentId",
                TRIM(CONCAT_WS(' ', NULLIF(sm.v_s_fname, ''), NULLIF(sm.v_s_mname, ''), NULLIF(sm.v_s_lname, ''))) AS "stdFullName",
                sm.v_aadhar AS "adharNo",
                CONCAT_WS(' ', c.v_classname, CASE WHEN sec.v_sectionname IS NOT NULL THEN 'Sec. ' || sec.v_sectionname ELSE NULL END) AS "className",
                sm.v_registrationno AS "rollNo",
                TO_CHAR(sm.dt_birthdate, 'DD-MM-YYYY') AS "dob",
                CASE
                    WHEN ses.dt_startyear IS NOT NULL AND ses.dt_endyear IS NOT NULL
                        THEN EXTRACT(YEAR FROM ses.dt_startyear)::text || ' - ' || EXTRACT(YEAR FROM ses.dt_endyear)::text
                    ELSE COALESCE(ses.v_remark, sr."Fk_SessionID"::text)
                END AS "session",
                sm.v_admissionno AS "admissionNo",
                sh."Pk_SubjectHead_M" AS "subHeadId",
                COALESCE(sh."V_SubjectHeadName", 'Subject ' || sr."Fk_SubjectHead"::text) AS "subHead",
                shc."Pk_SubjectChild_C" AS "subChildId",
                COALESCE(shc."V_SubjectChild", 'Item ' || sr."Fk_SubChild"::text) AS "subCName",
                CASE WHEN UPPER(TRIM(COALESCE(sr."V_Term1", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(sr."V_Term1") END AS "term1",
                CASE WHEN UPPER(TRIM(COALESCE(sr."V_Term2", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(sr."V_Term2") END AS "term2",
                CASE WHEN UPPER(TRIM(COALESCE(sr."V_Term3", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(sr."V_Term3") END AS "term3",
                CASE WHEN UPPER(TRIM(COALESCE(sr."V_FinalAgg", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(sr."V_FinalAgg") END AS "finalAgg"
            FROM public."Tbl_StudentMarks" sr
            LEFT JOIN public.tbl_student_m sm ON sr."Fk_StudentID" = sm.pk_student_m
            LEFT JOIN LATERAL (
                SELECT sc.fk_sectionid
                FROM public.tbl_student_c sc
                WHERE sc.fk_student_m = sr."Fk_StudentID"
                  AND sc.fk_sessionid = sr."Fk_SessionID"
                  AND COALESCE(sc.b_isdelete, false) = false
                ORDER BY COALESCE(sc.fk_classid = sr."Fk_ClassID", false) DESC,
                         sc.b_currentclass DESC NULLS LAST,
                         sc.pk_student_c DESC
                LIMIT 1
            ) sc ON true
            LEFT JOIN public."Tbl_SubjectHead_M" sh ON sr."Fk_SubjectHead" = sh."Pk_SubjectHead_M"
            LEFT JOIN public."Tbl_SubHeadChild" shc ON sr."Fk_SubChild" = shc."Pk_SubjectChild_C"
            LEFT JOIN public.tbl_class_m c ON sr."Fk_ClassID" = c.pk_class_m
            LEFT JOIN public.tbl_session_m ses ON sr."Fk_SessionID" = ses.pk_session_m
            LEFT JOIN public.tbl_section_m sec ON sc.fk_sectionid = sec.pk_section_m
            WHERE sr."Fk_SessionID" = $1
              AND sr."Fk_ClassID" = $2
              AND sr."Fk_StudentID" = $3
            ORDER BY sr."Fk_SubjectHead", sr."Fk_SubChild", sr."Pk_StdMarks_M";
        `;

        const graphQuery = `
            SELECT
                sag."Fk_SubjectID" AS "rptSubId",
                COALESCE(rcs."V_SubjectName", 'Subject ' || sag."Fk_SubjectID"::text) AS "subName",
                sag."D_Percentage" AS "percentage",
                CASE WHEN UPPER(TRIM(COALESCE(sag."V_Remark", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(sag."V_Remark") END AS "remark"
            FROM public."Tbl_StdAchievementGraph" sag
            LEFT JOIN public."Tbl_RptCardSubject" rcs ON sag."Fk_SubjectID" = rcs."Pk_ReportCSubject"
            WHERE sag."Fk_SessionID" = $1
              AND sag."Fk_ClassID" = $2
              AND sag."Fk_StudentID" = $3
              AND (
                  LOWER(REPLACE(REPLACE(TRIM(COALESCE(sag."V_Term", '')), ' ', ''), '-', '')) = LOWER(REPLACE(REPLACE(TRIM($4), ' ', ''), '-', ''))
                  OR (
                      LOWER(REPLACE(REPLACE(TRIM($4), ' ', ''), '-', '')) IN ('term1', 'termi', 't1', 'i', '1')
                      AND LOWER(REPLACE(REPLACE(TRIM(COALESCE(sag."V_Term", '')), ' ', ''), '-', '')) IN ('term1', 'termi', 't1', 'i', '1')
                  )
                  OR (
                      LOWER(REPLACE(REPLACE(TRIM($4), ' ', ''), '-', '')) IN ('term2', 'termii', 't2', 'ii', '2')
                      AND LOWER(REPLACE(REPLACE(TRIM(COALESCE(sag."V_Term", '')), ' ', ''), '-', '')) IN ('term2', 'termii', 't2', 'ii', '2')
                  )
                  OR (
                      LOWER(REPLACE(REPLACE(TRIM($4), ' ', ''), '-', '')) IN ('term3', 'termiii', 't3', 'iii', '3')
                      AND LOWER(REPLACE(REPLACE(TRIM(COALESCE(sag."V_Term", '')), ' ', ''), '-', '')) IN ('term3', 'termiii', 't3', 'iii', '3')
                  )
              );
        `;

        const [marksRes, graphRes] = await Promise.all([
            pool.query(marksQuery, [sessionId, classId, studentId]),
            pool.query(graphQuery, [sessionId, classId, studentId, normalizedTerm])
        ]);

        return {
            reportType: "PRE_PRIMARY",
            term: normalizedTerm,
            header: marksRes.rows[0] || null,
            marks: marksRes.rows,
            achievementGraph: graphRes.rows
        };
    };

    const fetchPrimaryToTenth = async () => {
        const marksQuery = `
            SELECT
                sm.pk_student_m AS "stdId",
                TRIM(CONCAT_WS(' ', NULLIF(sm.v_s_fname, ''), NULLIF(sm.v_s_mname, ''), NULLIF(sm.v_s_lname, ''))) AS "stdName",
                sm.v_admissionno AS "adNo",
                CONCAT_WS(' ', c.v_classname, CASE WHEN sec.v_sectionname IS NOT NULL THEN 'Sec. ' || sec.v_sectionname ELSE NULL END) AS "className",
                sm.v_registrationno AS "regis",
                TO_CHAR(sm.dt_birthdate, 'DD/MM/YYYY') AS "dob",
                CASE
                    WHEN ses.dt_startyear IS NOT NULL AND ses.dt_endyear IS NOT NULL
                        THEN EXTRACT(YEAR FROM ses.dt_startyear)::text || ' - ' || EXTRACT(YEAR FROM ses.dt_endyear)::text
                    ELSE COALESCE(ses.v_remark, stm."Fk_SessionID"::text)
                END AS "session",
                sm.v_m_fname AS "mName",
                sm.v_f_fname AS "fName",
                sm.v_address1 AS "address",
                CONCAT_WS(', ', NULLIF(sm.v_f_mobileno, ''), NULLIF(sm.v_m_mobileno, '')) AS "telephone",
                stm."V_Term" AS "term",
                stm."Fk_SubjectID" AS "subId",
                COALESCE(sub."V_SubjectName", 'Subject ' || stm."Fk_SubjectID"::text) AS "subject",
                CASE WHEN UPPER(TRIM(COALESCE(stm."I_PeriodicTest"::text, ''))) IN ('', 'NULL') THEN 'Ab' ELSE TRIM(stm."I_PeriodicTest"::text) END AS "pt",
                CASE WHEN UPPER(TRIM(COALESCE(ptg."V_Grade", ''))) IN ('', 'NULL') THEN 'Ab' ELSE TRIM(ptg."V_Grade") END AS "ptGrade",
                CASE WHEN UPPER(TRIM(COALESCE(stm."I_NoteBook"::text, ''))) IN ('', 'NULL') THEN 'Ab' ELSE TRIM(stm."I_NoteBook"::text) END AS "nb",
                CASE WHEN UPPER(TRIM(COALESCE(stm."I_SubEn"::text, ''))) IN ('', 'NULL') THEN 'Ab' ELSE TRIM(stm."I_SubEn"::text) END AS "subEn",
                CASE WHEN UPPER(TRIM(COALESCE(stm."I_HYrExam"::text, ''))) IN ('', 'NULL') THEN 'Ab' ELSE TRIM(stm."I_HYrExam"::text) END AS "hYrEx",
                CASE WHEN UPPER(TRIM(COALESCE(stm."I_MarksObt"::text, ''))) IN ('', '0', 'NULL') THEN 'Ab' ELSE TRIM(stm."I_MarksObt"::text) END AS "markObt",
                CASE WHEN UPPER(TRIM(COALESCE(stm."V_Grade", ''))) IN ('', 'NULL') THEN 'Ab' ELSE TRIM(stm."V_Grade") END AS "grade",
                CASE WHEN UPPER(TRIM(COALESCE(stm."I_TotalMarksObt"::text, ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stm."I_TotalMarksObt"::text) END AS "totalMarkObt",
                CASE WHEN UPPER(TRIM(COALESCE(stm."V_OverallGrade", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stm."V_OverallGrade") END AS "overallGrade"
            FROM public."Tbl_StdTermMarksVtoVIII" stm
            LEFT JOIN public.tbl_student_m sm ON stm."Fk_StudentID" = sm.pk_student_m
            LEFT JOIN LATERAL (
                SELECT sc.fk_sectionid
                FROM public.tbl_student_c sc
                WHERE sc.fk_student_m = stm."Fk_StudentID"
                  AND sc.fk_sessionid = stm."Fk_SessionID"
                  AND COALESCE(sc.b_isdelete, false) = false
                ORDER BY COALESCE(sc.fk_classid = stm."Fk_ClassID", false) DESC,
                         sc.b_currentclass DESC NULLS LAST,
                         sc.pk_student_c DESC
                LIMIT 1
            ) sc ON true
            LEFT JOIN public.tbl_class_m c ON stm."Fk_ClassID" = c.pk_class_m
            LEFT JOIN public."Tbl_SubjectVtoVIII" sub ON stm."Fk_SubjectID" = sub."Pk_Subject_M"
            LEFT JOIN public.tbl_session_m ses ON stm."Fk_SessionID" = ses.pk_session_m
            LEFT JOIN public.tbl_section_m sec ON sc.fk_sectionid = sec.pk_section_m
            LEFT JOIN public."Tbl_PeriodicGradeItoX" ptg
                ON UPPER(TRIM(COALESCE(stm."I_PeriodicTest"::text, ''))) NOT IN ('', 'NULL')
               AND TRIM(ptg."V_GradeValue") = TRIM(stm."I_PeriodicTest"::text)
               AND COALESCE(ptg."B_IsDeleted", false) = false
            WHERE stm."Fk_SessionID" = $1
              AND stm."Fk_ClassID" = $2
              AND stm."Fk_StudentID" = $3
              AND (
                  LOWER(REPLACE(REPLACE(TRIM(COALESCE(stm."V_Term", '')), ' ', ''), '-', '')) = LOWER(REPLACE(REPLACE(TRIM($4), ' ', ''), '-', ''))
                  OR (
                      LOWER(REPLACE(REPLACE(TRIM($4), ' ', ''), '-', '')) IN ('term1', 'termi', 't1', 'i', '1')
                      AND LOWER(REPLACE(REPLACE(TRIM(COALESCE(stm."V_Term", '')), ' ', ''), '-', '')) IN ('term1', 'termi', 't1', 'i', '1')
                  )
                  OR (
                      LOWER(REPLACE(REPLACE(TRIM($4), ' ', ''), '-', '')) IN ('term2', 'termii', 't2', 'ii', '2')
                      AND LOWER(REPLACE(REPLACE(TRIM(COALESCE(stm."V_Term", '')), ' ', ''), '-', '')) IN ('term2', 'termii', 't2', 'ii', '2')
                  )
                  OR (
                      LOWER(REPLACE(REPLACE(TRIM($4), ' ', ''), '-', '')) IN ('term3', 'termiii', 't3', 'iii', '3')
                      AND LOWER(REPLACE(REPLACE(TRIM(COALESCE(stm."V_Term", '')), ' ', ''), '-', '')) IN ('term3', 'termiii', 't3', 'iii', '3')
                  )
                  OR $4 = ''
              )
            ORDER BY stm."Fk_SubjectID", stm."Pk_StdTermMarks";
        `;

        const detailsQuery = `
            SELECT
                COALESCE(sub."V_Subname", 'Area ' || stmd."Fk_SubjectID"::text) AS "subName",
                COALESCE(sub."V_Table", 'Co-Scholastic') AS "table",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_Term1", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_Term1") END AS "term1",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_Term2", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_Term2") END AS "term2",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_Height", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_Height") END AS "height",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_Weight", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_Weight") END AS "weight",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_BloodGrp", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_BloodGrp") END AS "bloodGrp",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_VisionL", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_VisionL") END AS "visionL",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_VissionR", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_VissionR") END AS "visionR",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_DentalHygiene", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_DentalHygiene") END AS "dental",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_Result", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_Result") END AS "result",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_Goal", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_Goal") END AS "goal",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_Strength", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_Strength") END AS "strength",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_Hobbies", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_Hobbies") END AS "hobbies",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_Achievements", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_Achievements") END AS "achievement",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_TeacherRemark", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_TeacherRemark") END AS "tRemark",
                CASE WHEN UPPER(TRIM(COALESCE(stmd."V_PrincipalRemark", ''))) IN ('', 'NULL') THEN NULL ELSE TRIM(stmd."V_PrincipalRemark") END AS "pRemark",
                TO_CHAR(stmd."Dt_Date", 'DD/MM/YYYY') AS "resultDate"
            FROM public."Tbl_StdTermMarksDetails" stmd
            LEFT JOIN public."Tbl_SubjectNTablesDetails" sub ON stmd."Fk_SubjectID" = sub."Pk_SubTableDetails"
            WHERE stmd."Fk_SessionID" = $1
              AND stmd."Fk_ClassID" = $2
              AND stmd."Fk_StudentID" = $3
            ORDER BY stmd."Fk_SubjectID", stmd."Pk_StdDetails";
        `;

        const [marksRes, detailsRes] = await Promise.all([
            pool.query(marksQuery, [sessionId, classId, studentId, normalizedTerm]),
            pool.query(detailsQuery, [sessionId, classId, studentId])
        ]);

        return {
            reportType: "PRIMARY_TO_TENTH",
            term: normalizedTerm,
            header: marksRes.rows[0] || null,
            marks: marksRes.rows,
            details: detailsRes.rows
        };
    };

    // Try the expected table first; if empty, fall back to the other table
    const primaryResult = isPrePrimary ? await fetchPrePrimary() : await fetchPrimaryToTenth();
    if (primaryResult.marks.length > 0) return primaryResult;

    const fallbackResult = isPrePrimary ? await fetchPrimaryToTenth() : await fetchPrePrimary();
    return fallbackResult.marks.length > 0 ? fallbackResult : primaryResult;
};

module.exports = {
    searchStudentsByName,
    getStudentFullHistory,
    getTermResultDetails
};
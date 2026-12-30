const pool = require("../config/db");


// ======================================================
// GET CLASSES
// ======================================================

const getClassesDropdown = async () => {

    const query = `
        SELECT
            pk_class_m AS pkid,
            v_classname AS name
        FROM tbl_class_m
        WHERE c_status = true
        ORDER BY pk_class_m ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};


// ======================================================
// CREATE ENQUIRY
// ======================================================

const createEnquiryTransaction = async (data) => {

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Auto Generate Enquiry Number (e.g., ENQ000001)
        const maxEnqQuery = `
            SELECT MAX(CAST(RIGHT(v_temp_encno, 6) AS INTEGER)) AS last_num
            FROM tbl_enquiry_m
            WHERE v_temp_encno LIKE 'ENQ%'
        `;

        const maxEnqRes = await client.query(maxEnqQuery);
        let lastNum = maxEnqRes.rows[0].last_num;

        lastNum = (lastNum === null) ? 1 : lastNum + 1;
        const newEnquiryNo = `ENQ${String(lastNum).padStart(6, '0')}`;

        const query = `
            INSERT INTO tbl_enquiry_m (
                v_temp_encno,
                v_childname,
                v_fathername,
                v_mothername,
                v_lastname,
                dt_dob,
                fk_admn_classid,
                v_pre_sclname,
                v_parent_occupation,
                n_father_contactno,
                n_mother_contactno,
                v_address,
                v_father_emailadd,
                v_mother_emailadd,
                b_transport,
                dt_incdate,
                v_gender,
                v_visited,
                b_payment,
                b_examstatus
            )
            VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
                $11, $12, $13, $14, $15, CURRENT_TIMESTAMP, $16, $17, FALSE, FALSE
            )
            RETURNING v_temp_encno, pk_tbl_enquiry
        `;

        const values = [
            newEnquiryNo,
            data.childName || data.name || data.firstName || data.studentName || '',
            data.fatherName || '',
            data.motherName || '',
            data.lastName || '',
            data.dob || null,
            data.classId || null,
            data.previousSchool || null,
            data.occupation || null,
            data.fatherMobile || '',
            data.motherMobile || '',
            data.address || '',
            data.fatherEmail || '',
            data.motherEmail || '',
            data.transport === true || data.transport === 'true',
            data.gender || 'Male',
            data.visited || 'School'
        ];
        const result = await client.query(query, values);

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
// SEARCH ENQUIRY BY NUMBER
// ======================================================

const getEnquiryByNumber = async (enqNo) => {

    const query = `
        SELECT 
            pk_tbl_enquiry,
            v_temp_encno,
            v_childname,
            v_fathername,
            v_mothername,
            v_lastname,
            dt_dob,
            fk_admn_classid,
            v_pre_sclname,
            v_parent_occupation,
            n_father_contactno,
            n_mother_contactno,
            v_address,
            v_father_emailadd,
            v_mother_emailadd,
            b_transport,
            dt_incdate,
            v_gender,
            v_visited,
            b_payment,
            b_examstatus 
        FROM public.tbl_enquiry_m 
        WHERE v_temp_encno = $1
        LIMIT 1
    `;

    const result = await pool.query(query, [enqNo]);

    if (result.rows.length === 0) {
        throw new Error("ENQUIRY_NOT_FOUND");
    }

    return result.rows[0];
};


// ======================================================
// GET ENQUIRY LIST (Filtered by register type + date range)
// Used by the new Enquiry List page
// ======================================================

const getEnquiryList = async (fromDate, toDate, registered) => {

    const query = `
        SELECT * FROM (
            SELECT
                enq.pk_tbl_enquiry AS "enqId",
                enq.v_temp_encno AS "enqNo",
                TRIM(
                    CONCAT(
                        enq.v_childname, ' ',
                        COALESCE(enq.v_fathername, ''), ' ',
                        enq.v_lastname
                    )
                ) AS "stdName",
                TO_CHAR(enq.dt_dob, 'DD/MM/YYYY') AS "dob",
                COALESCE(cls.v_classname, '') AS "clsName",
                enq.v_fathername AS "fName",
                enq.v_mothername AS "mName",
                enq.n_father_contactno AS "fMobNo",
                TO_CHAR(enq.dt_incdate, 'DD/MM/YYYY') AS "enqDate",
                CASE
                    WHEN enq.v_admissionno IS NULL THEN 'Not Registered'
                    ELSE enq.v_admissionno
                END AS "registerWith",
                CASE
                    WHEN enq.v_admissionno IS NULL THEN 'NotRegistered'
                    ELSE 'Registered'
                END AS "registerWithSearch",
                enq.v_pre_sclname AS "referBy",
                enq.v_visited AS "visit",
                enq.v_remarks AS "remarks"
            FROM tbl_enquiry_m enq
            LEFT JOIN tbl_class_m cls
                ON enq.fk_admn_classid = cls.pk_class_m
            WHERE enq.dt_incdate::date BETWEEN $1 AND $2
        ) tbl
        WHERE "registerWithSearch" = $3
        ORDER BY "enqId" DESC
    `;

    const result = await pool.query(query, [fromDate, toDate, registered]);
    return result.rows;
};


// ======================================================
// GET ENQUIRY BY ID (for the View/Update modal)
// ======================================================

const getEnquiryById = async (enqId) => {

    const query = `
        SELECT
            enq.pk_tbl_enquiry AS "enqId",
            enq.v_temp_encno AS "enqNo",
            enq.v_childname AS "childName",
            TO_CHAR(enq.dt_dob, 'DD/MM/YYYY') AS "dob",
            TO_CHAR(enq.dt_incdate, 'DD/MM/YYYY') AS "enqDate",
            CASE WHEN enq.b_transport THEN 'Yes' ELSE 'No' END AS "transport",
            COALESCE(cls.v_classname, '') AS "className",
            enq.v_gender AS "gender",
            enq.v_fathername AS "fName",
            enq.v_mothername AS "mName",
            enq.n_father_contactno AS "fMobNo",
            enq.n_mother_contactno AS "mMobNo",
            enq.v_father_emailadd AS "fEmail",
            enq.v_mother_emailadd AS "mEmail",
            enq.v_address AS "address",
            enq.v_remarks AS "remarks"
        FROM tbl_enquiry_m enq
        LEFT JOIN tbl_class_m cls
            ON enq.fk_admn_classid = cls.pk_class_m
        WHERE enq.pk_tbl_enquiry = $1
    `;

    const result = await pool.query(query, [enqId]);
    return result.rows[0] || null;
};


// ======================================================
// UPDATE ENQUIRY REMARK
// ======================================================

const updateEnquiryRemark = async (enqId, remark, fkUserId) => {

    const query = `
        UPDATE tbl_enquiry_m
        SET
            v_remarks = $1,
            fk_userid = $2,
            dt_updatedon = CURRENT_TIMESTAMP
        WHERE pk_tbl_enquiry = $3
        RETURNING pk_tbl_enquiry AS "enqId"
    `;

    const result = await pool.query(query, [remark, fkUserId, enqId]);

    if (result.rows.length === 0) {
        throw new Error("Enquiry not found.");
    }

    return result.rows[0];
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {
    getClassesDropdown,
    createEnquiryTransaction,
    getEnquiryByNumber,
    getEnquiryList,
    getEnquiryById,
    updateEnquiryRemark
};

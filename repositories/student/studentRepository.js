const pool = require("../../config/db");
const path = require("path");
const fs = require("fs");

// ======================================================
// 1. GET ALL STUDENTS
// ======================================================

const getStudentList = async (classId) => {
    let query = `
        SELECT 
            m.pk_student_m AS "studentMasterId",
            c.pk_student_c AS "studentChildId",
            m.v_admissionno AS "admissionNo",
            COALESCE(c.v_rollno, '') AS "rollNo",
            m.v_registrationno AS "regNo",
            (m.v_s_fname || ' ' || COALESCE(m.v_s_mname, '') || ' ' || m.v_s_lname) AS "stdFullName",
            TO_CHAR(m.dt_birthdate, 'DD/MM/YYYY') AS "dob",
            m.v_cardno AS "cardNo",
            cors.v_coursename AS "courseName",
            cls.v_classname AS "className",
            COALESCE(sect.v_sectionname, '') AS "sectionName",
            m.v_address1 AS "address",
            CASE 
                WHEN m.c_rte = TRUE THEN 'RTE'
                WHEN m.c_discount = TRUE THEN 'Discount ' || m.d_discount || '%'
                ELSE 'No-discount'
            END AS "rteStatus",
            m.v_contactno AS "sContactNo",
            m.v_s_gender AS "sGender",
            COALESCE(m.v_admissiontype, '') AS "admissionType",            
            COALESCE(m.n_validity::text, '') AS "validity",
            COALESCE(m.v_aadhar, '') AS "adhar",
            COALESCE(hm.v_house, '') AS "house",
            (ses.dt_startyear || ' - ' || ses.dt_endyear) AS "session",
            m.c_status AS "status",
            c.fk_sectionid AS "sectionId",
            TO_CHAR(m.dt_doj, 'DD/MM/YYYY') AS "dateOfAdmission",
            EXTRACT(YEAR FROM age(CURRENT_DATE, m.dt_birthdate)) AS "age", 
            (m.v_f_fname || ' ' || m.v_s_lname) AS "fatherName",
            m.v_f_mobileno AS "fatherContactNo",
            (m.v_m_fname || ' ' || m.v_s_lname) AS "motherName",
            m.v_m_mobileno AS "motherContactNo",
            cas.v_caste AS "caste",
            catm.v_category AS "category", 
            'Private' AS "transportType", 
            '' AS "route" 
        FROM tbl_student_m m
        INNER JOIN tbl_student_c c ON m.pk_student_m = c.fk_student_m
        INNER JOIN tbl_session_m ses ON ses.pk_session_m = c.fk_sessionid
        INNER JOIN tbl_class_m cls ON cls.pk_class_m = c.fk_classid
        INNER JOIN tbl_course_m cors ON cors.pk_course_m = c.fk_courseid
        LEFT JOIN tbl_section_m sect ON sect.pk_section_m = c.fk_sectionid
        LEFT OUTER JOIN tbl_house_m hm ON m.fk_houseid = hm.pk_house_m
        LEFT OUTER JOIN tbl_caste_m cas ON cas.pk_caste_m = m.fk_castid
        LEFT OUTER JOIN tbl_category_m catm ON catm.pk_category_m = cas.fk_category_m
        WHERE c.b_currentclass = TRUE 
          AND m.c_status = 'TRUE' 
          AND m.b_tc = false
    `;

    const values = [];

    // Apply class filter if not "All Class" (-1)
    if (classId && classId !== '-1') {
        query += ` AND c.fk_classid = $1`;
        values.push(classId);
    }

    // Apply order
    query += ` ORDER BY cls.v_classname ASC`;

    try {
        const result = await pool.query(query, values);
        return result.rows;
    } catch (error) {
        console.error("Error executing query:", error);
        throw error;
    }
};

// ======================================================
// 2. GET STUDENT BY ID
// ======================================================

const getStudentById = async (studentId) => {
    let query = `
        SELECT 
            m.pk_student_m AS "studentMasterId",
            c.pk_student_c AS "studentChildId",
            m.fk_userid AS "userId",
            m.v_registrationno AS "regNo",
            c.v_rollno AS "rollNo",
            m.v_cardno AS "cardNo",
            m.v_admissionno AS "admissionNo",
            TO_CHAR(m.dt_doj, 'YYYY-MM-DD') AS "dtDOJ",
            m.b_tc AS "tcStatus",
            m.v_tcno AS "tcNo",
            m.dt_tcdate AS "tcDate",
            c.fk_sessionid AS "sessionId",
            c.fk_classid AS "classId",
            cls.v_classname AS "className",
            cors.v_coursename AS "courseName",
            cors.pk_course_m AS "courseId",
            m.fk_religionid AS "religionId",
            rel.v_religion AS "religion",
            rel.fk_nationality_m AS "nationalityId",
            nat.v_nationality AS "nationality",
            m.v_s_salutation AS "salutation",
            (m.v_s_fname || ' ' || COALESCE(m.v_s_mname, '') || ' ' || m.v_s_lname) AS "stdFullName",
            m.v_s_fname AS "sFName",
            m.v_s_mname AS "sMName",
            m.v_s_lname AS "sLName",
            m.v_s_gender AS "sGender",
            m.v_s_marital_status AS "sMaritalStatus",
            COALESCE(m.v_s_bloodgroup, '') AS "sBloodGrp",
            m.fk_category_m AS "categoryId",
            catm.v_category AS "category",
            m.v_subcast AS "sSubCast",
            m.fk_castid AS "castId",
            cas.v_caste AS "castName",
            c.fk_sectionid AS "sectionId",
            sect.v_sectionname AS "sectionName",
            TO_CHAR(m.dt_birthdate, 'YYYY-MM-DD') AS "dob",
            m.v_placeofbirth AS "birthPlace",
            m.v_email AS "sEmailId",
            m.v_contactno AS "sContactNo",
            m.v_alternateno AS "sAlternateNo",
            m.v_address1 AS "sAddress1",
            m.v_pincode1 AS "sPincode1",
            m.fk_cityid_1 AS "sCityId1",
            city1.v_city AS "cityName1",
            city1.fk_state_m AS "stateId1",
            state1.v_state AS "stateName1",
            state1.fk_country_m AS "countryId1",
            country1.v_country AS "countryName1",
            m.v_address2 AS "sAddress2",
            m.v_pincode2 AS "sPincode2",
            m.fk_cityid_2 AS "sCityId2",
            city2.v_city AS "cityName2",
            city2.fk_state_m AS "stateId2",
            state2.v_state AS "stateName2",
            state2.fk_country_m AS "countryId2",
            country2.v_country AS "countryName2",
            m.v_f_fname AS "fFName",
            m.v_f_lname AS "fLName",
            (m.v_f_fname || ' ' || m.v_f_lname) AS "fFullName",
            m.v_f_job_title AS "fJobTitle",
            m.c_f_jobtype AS "fJobType",
            m.v_f_job_company AS "fJobCompany",
            m.v_f_email AS "fEmail",
            m.v_f_fax AS "fFax",
            m.v_f_qualification AS "fQualification",
            m.v_f_mobileno AS "fMobileNo",
            m.v_f_officeno AS "fOfficeNo",
            m.v_f_homephoneno AS "fHomePhoneNo",
            m.v_m_fname AS "mFName",
            m.v_m_lname AS "mLName",
            (m.v_m_fname || ' ' || m.v_m_lname) AS "mFullName",
            m.v_m_job_title AS "mJobTitle",
            m.c_m_jobtype AS "mJobType",
            m.v_m_job_company AS "mJobCompany",
            m.v_m_email AS "mEmail",
            m.v_m_fax AS "mFax",
            m.v_m_qualification AS "mQualification",
            m.v_m_mobileno AS "mMobileNo",
            m.v_m_officeno AS "mOfficeNo",
            m.v_m_homephoneno AS "mHomePhoneNo",
            m.v_g_fname AS "gFName",
            m.v_g_lname AS "gLName",
            m.v_g_job_title AS "gJobTitle",
            COALESCE(m.c_g_jobtype, '') AS "gJobType",
            m.v_g_job_company AS "gJobCompany",
            m.v_g_email AS "gEmail",
            m.v_g_fax AS "gFax",
            m.v_g_qualification AS "gQualification",
            m.v_g_mobileno AS "gMobileNo",
            m.v_g_officeno AS "gOfficeNo",
            m.v_g_homephoneno AS "gHomePhoneNo",
            m.v_remark AS "remark",
            m.c_status AS "sStatus",
            m.c_rte AS "rte",
            COALESCE(m.d_admissionfees, 0) AS "admissionFees",
            COALESCE(m.v_feesreceiptno, '') AS "feesReceiptNo",
            COALESCE(m.v_feesremark, '') AS "feesRemark",
            COALESCE(m.v_aadhar, '') AS "adhar",
            COALESCE(m.fk_houseid, 0) AS "house",
            m.c_discount AS "isDiscount",
            m.d_discount AS "discount",
            m.v_altcardno AS "altCardNo",
            m.v_admissiontype AS "admissionType",
            m.n_validity AS "validity",
            m.v_student_photo AS "studentPhoto",
            m.v_cast_cert AS "castCert",
            m.v_prev_tc AS "prevTC",
            m.v_birth_cert AS "birthCert",
            m.v_optional_doc AS "optionalDoc",
            m.fk_branchid AS "branch",
            m.v_mother_tongue AS "motherTongue",
            m.v_f_aadhar AS "fatherAadharNo",
            m.v_m_aadhar AS "motherAadharNo"       

        FROM tbl_student_m m
        INNER JOIN tbl_student_c c ON m.pk_student_m = c.fk_student_m
        INNER JOIN tbl_class_m cls ON c.fk_classid = cls.pk_class_m
        INNER JOIN tbl_course_m cors ON c.fk_courseid = cors.pk_course_m
        LEFT JOIN tbl_section_m sect ON sect.pk_section_m = c.fk_sectionid
        LEFT JOIN tbl_religion_m rel ON m.fk_religionid = rel.pk_religion_m
        LEFT JOIN tbl_nationality_m nat ON rel.fk_nationality_m = nat.pk_nationality_m
        LEFT JOIN tbl_caste_m cas ON cas.pk_caste_m = m.fk_castid
        LEFT JOIN tbl_category_m catm ON catm.pk_category_m = m.fk_category_m
        LEFT JOIN tbl_city_m city1 ON m.fk_cityid_1 = city1.pk_city_m
        LEFT JOIN tbl_city_m city2 ON m.fk_cityid_2 = city2.pk_city_m
        LEFT JOIN tbl_state_m state1 ON city1.fk_state_m = state1.pk_state_m
        LEFT JOIN tbl_state_m state2 ON city2.fk_state_m = state2.pk_state_m
        LEFT JOIN tbl_country_m country1 ON state1.fk_country_m = country1.pk_country_m
        LEFT JOIN tbl_country_m country2 ON state2.fk_country_m = country2.pk_country_m
        WHERE m.pk_student_m = $1
    `;

    try {
        const result = await pool.query(query, [studentId]);
        let student = result.rows[0] || null;

        if (student) {
            // Dynamically scan the student's aadharcard folder on the server
            // const aadharDir = path.join(__dirname, `../../uploads/student/aadharcard/${studentId}`);
            const aadharDir = path.join(__dirname, `../../uploads/student/${studentId}/aadharcard`);
            if (fs.existsSync(aadharDir)) {
                const files = fs.readdirSync(aadharDir);
                // Identify front and back files based on naming convention or order
                student.Aadhaarfront = files.find(f => /^front/i.test(f)) || files[0] || null;
                student.Aadhaarback = files.find(f => /^back/i.test(f)) || files[1] || null;
            } else {
                student.Aadhaarfront = null;
                student.Aadhaarback = null;
            }
        }

        return student;
    } catch (error) {
        console.error("Error executing getStudentById query:", error);
        throw error;
    }
};

// ======================================================
// 2. GET STUDENT BY Class and Session
// ======================================================
const getStudentDropdownByClass = async (classId, sessionId) => {
    const query = `
        SELECT DISTINCT 
            STD_M.pk_student_m AS "studentId",
            (STD_M.v_admissionno || ' (' || STD_M.v_s_fname || ' ' || STD_M.v_s_lname || ')') AS "studentName"
        FROM tbl_student_m STD_M 
        INNER JOIN tbl_student_c STD_C ON STD_M.pk_student_m = STD_C.fk_student_m
        WHERE STD_C.fk_classid = $1 
          AND STD_C.fk_sessionid = $2
          AND STD_M.c_status = true
        ORDER BY "studentName", "studentId";
    `;

    const values = [classId, sessionId];

    try {
        const { rows } = await pool.query(query, values);
        return rows;
    } catch (error) {
        console.error("Repository Error - getStudentDropdownByClass:", error);
        throw error;
    }
};


// ======================================================
// 3. CREATE STUDENT (Admission logic based on SP)
// ======================================================

const createStudent = async (data) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // -----------------------------------------------
        // 1. Check Duplicate Registration No
        // -----------------------------------------------
        if (data.registrationNo) {
            const checkRegQuery = `SELECT 1 FROM tbl_student_m WHERE v_registrationno = $1`;
            const checkReg = await client.query(checkRegQuery, [data.registrationNo]);
            if (checkReg.rows.length > 0) throw new Error("Registration No. Already Exist in Database.");
        }

        // -----------------------------------------------
        // 2. Check Duplicate Card No
        // -----------------------------------------------
        if (data.cardNo) {
            const checkCardQuery = `SELECT 1 FROM tbl_student_m WHERE v_cardno = $1 AND v_cardno IS NOT NULL AND v_cardno <> ''`;
            const checkCard = await client.query(checkCardQuery, [data.cardNo]);
            if (checkCard.rows.length > 0) throw new Error("Card no. already exists.");
        }

        // -----------------------------------------------
        // 3. Auto Generate Admission Number
        // -----------------------------------------------
        const maxAdmnQuery = `
            SELECT MAX(CAST(RIGHT(v_admissionno, 6) AS INTEGER)) AS last_num 
            FROM tbl_student_m WHERE v_admissionno LIKE 'STD%'
        `;
        const maxAdmnRes = await client.query(maxAdmnQuery);
        let lastNum = maxAdmnRes.rows[0].last_num;
        lastNum = (lastNum === null) ? 1 : lastNum + 1;
        const newAdmissionNo = `STD${String(lastNum).padStart(6, '0')}`;

        // -----------------------------------------------
        // 4. Handle Demo Admission Defaults
        // -----------------------------------------------
        let religionId = data.religion;
        let categoryId = data.category;
        let casteId = data.caste;

        if (data.admissionType === 'Demo') {
            religionId = religionId || 8;
            categoryId = categoryId || 1;
            casteId = casteId || 1;
        }

        // -----------------------------------------------
        // 5. INSERT INTO tbl_student_m (Master Table)
        // -----------------------------------------------
        const insertMasterQuery = `
            INSERT INTO tbl_student_m (
                fk_userid, v_cardno, v_admissionno, dt_doj, v_registrationno,
                v_s_salutation, v_s_fname, v_s_mname, v_s_lname, v_s_gender,
                v_s_bloodgroup, dt_birthdate, v_placeofbirth, v_email, v_contactno,
                v_address1, v_pincode1, fk_cityid_1, v_f_fname, v_f_lname, v_f_job_title,
                v_f_email, v_f_mobileno, v_m_fname, v_m_lname, v_m_mobileno,
                fk_religionid, fk_category_m, fk_castid, b_tc, v_tcno, dt_tcdate, 
                c_rte, c_discount, d_discount, v_aadhar, fk_houseid, v_admissiontype, 
                n_validity, fk_sessionid, fk_classid, v_student_photo, v_cast_cert, 
                v_prev_tc, v_birth_cert, v_optional_doc, fk_branchid, v_mother_tongue, 
                v_f_aadhar, v_m_aadhar, dt_createdon, c_status, b_isdelete
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
                $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21,
                $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, 
                $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, 
                $44, $45, $46, $47, $48, $49, $50, CURRENT_TIMESTAMP, TRUE, FALSE
            ) RETURNING pk_student_m AS studentid
        `;

        const masterValues = [
            data.fkUserId, data.cardNo, newAdmissionNo, data.doj || null, data.registrationNo,
            data.salutation, data.firstName, data.middleName, data.lastName, data.gender,
            data.bloodGroup, data.dob || null, data.birthPlace, data.fatherEmail, data.mobileNo,
            data.address, data.pincode, data.city || null, data.fatherName, data.lastName, data.fatherJobTitle,
            data.fatherEmail, data.fatherMobile, data.motherName, data.lastName, data.motherMobile,
            religionId || null, categoryId || null, casteId || null, data.tcReceived === 'Yes', data.tcNo, data.tcDate || null,
            data.isRte || false, data.isDiscounted || false, data.discountPercent || 0, data.aadharNo, data.house || null, data.admissionType,
            data.validity || null, data.sessionYear || null, data.classId || null, data.studentPhoto || null, data.castCertificate || null,
            data.tcCertificate || null, data.birthCertificate || null, data.optionalDoc || null, data.branch || null, data.motherTongue || null,
            data.fatherAadharNo || null, data.motherAadharNo || null
        ];

        const masterResult = await client.query(insertMasterQuery, masterValues);
        const newStudentId = masterResult.rows[0].studentid;

        // -----------------------------------------------
        // 6. INSERT INTO tbl_student_c (Child Table)
        // -----------------------------------------------
        const insertChildQuery = `
            INSERT INTO tbl_student_c (
                fk_student_m, fk_userid, v_rollno, fk_sessionid, fk_courseid, 
                fk_classid, fk_sectionid, b_currentclass, dt_createdon, b_isdelete
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, TRUE, CURRENT_TIMESTAMP, FALSE
            )
        `;
        const childValues = [
            newStudentId, data.fkUserId, data.rollNo, data.sessionYear,
            data.course, data.classId, data.section
        ];
        await client.query(insertChildQuery, childValues);

        // -----------------------------------------------
        // 7. Update Enquiry Table (If EnqNo is present)
        // -----------------------------------------------
        if (data.enquiryNo) {
            const updateEnqQuery = `UPDATE tbl_enquiry_m SET fk_studentid = $1, v_admissionno = $2 WHERE v_temp_encno = $3`;
            await client.query(updateEnqQuery, [newStudentId, newAdmissionNo, data.enquiryNo]);
        }

        // -----------------------------------------------
        // 8. PHYSICAL FILE MOVING LOGIC
        // -----------------------------------------------
        const tempFolder = path.join(__dirname, `../../uploads/student/temp`);
        const photoFolderPath = path.join(__dirname, `../../uploads/student/${newStudentId}/photos`);
        const documentFolderPath = path.join(__dirname, `../../uploads/student/${newStudentId}/documents`);
        // const aadharFolderPath = path.join(__dirname, `../../uploads/student/${newStudentId}/aadharcard`);
        const aadharFolderPath = path.join(__dirname, `../../uploads/student/${newStudentId}/aadharcard`);


        // Create specific directories only if respective files exist
        if (data.studentPhoto && !fs.existsSync(photoFolderPath)) fs.mkdirSync(photoFolderPath, { recursive: true });
        if ((data.castCertificate || data.tcCertificate || data.birthCertificate || data.optionalDoc) && !fs.existsSync(documentFolderPath)) fs.mkdirSync(documentFolderPath, { recursive: true });
        if ((data.Aadhaarfront || data.Aadhaarback) && !fs.existsSync(aadharFolderPath)) fs.mkdirSync(aadharFolderPath, { recursive: true });

        // Helper to safely move files
        const moveFile = (fileName, targetDir) => {
            if (!fileName) return;
            const oldPath = path.join(tempFolder, fileName);
            const newPath = path.join(targetDir, fileName);
            if (fs.existsSync(oldPath)) fs.renameSync(oldPath, newPath);
        };

        moveFile(data.studentPhoto, photoFolderPath);
        moveFile(data.castCertificate, documentFolderPath);
        moveFile(data.tcCertificate, documentFolderPath);
        moveFile(data.birthCertificate, documentFolderPath);
        moveFile(data.optionalDoc, documentFolderPath);
        moveFile(data.Aadhaarfront, aadharFolderPath);
        moveFile(data.Aadhaarback, aadharFolderPath);

        // -----------------------------------------------
        // 9. COMMIT TRANSACTION
        // -----------------------------------------------
        await client.query("COMMIT");
        return { studentid: newStudentId, admissionno: newAdmissionNo };

    } catch (error) {
        // -----------------------------------------------
        // 10. ROLLBACK & TEMP FILE CLEANUP ON ERROR
        // -----------------------------------------------
        await client.query("ROLLBACK");

        try {
            const tempFolder = path.join(__dirname, `../../uploads/student/temp`);
            const orphanedFiles = [
                data.studentPhoto, data.castCertificate, data.tcCertificate,
                data.birthCertificate, data.optionalDoc, data.Aadhaarfront, data.Aadhaarback
            ];

            orphanedFiles.forEach(fileName => {
                if (fileName) {
                    const tempPath = path.join(tempFolder, fileName);
                    if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
                }
            });
        } catch (cleanupError) {
            console.error("Temp file cleanup failed:", cleanupError);
        }

        throw error;
    } finally {
        client.release();
    }
};


// ======================================================
// 4. UPDATE STUDENT
// ======================================================

const updateStudent = async (studentId, data) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // -----------------------------------------------
        // 1. UPDATE tbl_student_m (Fixed Parameter Indexing)
        // -----------------------------------------------
        const updateMasterQuery = `
            UPDATE tbl_student_m
            SET
                fk_userid = $1, v_registrationno = $2, v_cardno = $3, dt_doj = $4,
                v_s_salutation = $5, v_s_fname = $6, v_s_mname = $7, v_s_lname = $8,
                v_s_gender = $9, v_s_bloodgroup = $10, dt_birthdate = $11,
                v_placeofbirth = $12, v_contactno = $13, v_address1 = $14,
                v_pincode1 = $15, fk_cityid_1 = $16, v_f_fname = $17,
                v_f_job_title = $18, v_f_email = $19, v_f_mobileno = $20,
                v_m_fname = $21, v_m_mobileno = $22, fk_religionid = $23,
                fk_category_m = $24, fk_castid = $25, b_tc = $26,
                v_tcno = $27, dt_tcdate = $28, c_rte = $29,
                c_discount = $30, d_discount = $31, v_aadhar = $32,
                fk_houseid = $33, v_admissiontype = $34, n_validity = $35,
                v_student_photo = COALESCE($36, v_student_photo),
              
                
                fk_branchid = $41,
                v_mother_tongue = $42,
                v_f_aadhar = $43,
                v_m_aadhar = $44,
                dt_updatedon = CURRENT_TIMESTAMP
            WHERE pk_student_m = $45
            RETURNING pk_student_m AS studentid
        `;

        const masterValues = [
            data.fkUserId, data.registrationNo, data.cardNo, data.doj || null,
            data.salutation, data.firstName, data.middleName, data.lastName,
            data.gender, data.bloodGroup, data.dob || null, data.birthPlace,
            data.mobileNo, data.address, data.pincode, data.city || null,
            data.fatherName, data.fatherJobTitle, data.fatherEmail, data.fatherMobile,
            data.motherName, data.motherMobile, data.religion || null,
            data.category || null, data.caste || null, data.tcReceived === 'Yes',
            data.tcNo, data.tcDate || null, data.isRte === 'true' || data.isRte === true,
            data.isDiscounted === 'true' || data.isDiscounted === true, data.discountPercent || 0,
            data.aadharNo, data.house || null, data.admissionType, data.validity || null,
            data.studentPhoto || null, data.castCertificate || null, data.tcCertificate || null,
            data.birthCertificate || null, data.optionalDoc || null,
            data.branch || null, data.motherTongue || null, data.fatherAadharNo || null, data.motherAadharNo || null,
            studentId // $45
        ];

        const result = await client.query(updateMasterQuery, masterValues);

        if (result.rows.length === 0) {
            throw new Error("Student not found.");
        }

        // -----------------------------------------------
        // 2. UPDATE tbl_student_c
        // -----------------------------------------------
        const updateChildQuery = `
            UPDATE tbl_student_c
            SET
                fk_userid = $1, v_rollno = $2, fk_sessionid = $3,
                fk_courseid = $4, fk_classid = $5, fk_sectionid = $6,
                dt_updatedon = CURRENT_TIMESTAMP
            WHERE fk_student_m = $7 AND b_currentclass = TRUE
        `;

        const childValues = [
            data.fkUserId, data.rollNo, data.sessionYear, data.course,
            data.classId, data.section, studentId
        ];

        await client.query(updateChildQuery, childValues);

        // -----------------------------------------------
        // 3. PHYSICAL FILE MOVING LOGIC
        // -----------------------------------------------
        const tempFolder = path.join(__dirname, `../../uploads/student/temp`);
        const photoFolderPath = path.join(__dirname, `../../uploads/student/${studentId}/photos`);
        const documentFolderPath = path.join(__dirname, `../../uploads/student/${studentId}/documents`);
        // const aadharFolderPath = path.join(__dirname, `../../uploads/student/aadharcard/${studentId}`);
        const aadharFolderPath = path.join(__dirname, `../../uploads/student/${studentId}/aadharcard`);


        // Create folders only if there's a new file to move
        if (data.studentPhoto && !fs.existsSync(photoFolderPath)) fs.mkdirSync(photoFolderPath, { recursive: true });
        if ((data.castCertificate || data.tcCertificate || data.birthCertificate || data.optionalDoc) && !fs.existsSync(documentFolderPath)) fs.mkdirSync(documentFolderPath, { recursive: true });
        if ((data.Aadhaarfront || data.Aadhaarback) && !fs.existsSync(aadharFolderPath)) fs.mkdirSync(aadharFolderPath, { recursive: true });

        // Helper to safely move files from temp to target
        const moveFile = (fileName, targetDir) => {
            if (!fileName) return;
            const oldPath = path.join(tempFolder, fileName);
            const newPath = path.join(targetDir, fileName);
            if (fs.existsSync(oldPath)) fs.renameSync(oldPath, newPath);
        };

        moveFile(data.studentPhoto, photoFolderPath);
        moveFile(data.castCertificate, documentFolderPath);
        moveFile(data.tcCertificate, documentFolderPath);
        moveFile(data.birthCertificate, documentFolderPath);
        moveFile(data.optionalDoc, documentFolderPath);
        moveFile(data.Aadhaarfront, aadharFolderPath);
        moveFile(data.Aadhaarback, aadharFolderPath);

        // -----------------------------------------------
        // 4. COMMIT TRANSACTION
        // -----------------------------------------------
        await client.query("COMMIT");
        return result.rows[0];

    } catch (error) {
        // -----------------------------------------------
        // 5. ROLLBACK & TEMP FILE CLEANUP
        // -----------------------------------------------
        await client.query("ROLLBACK");

        try {
            const tempFolder = path.join(__dirname, `../../uploads/student/temp`);
            const orphanedFiles = [
                data.studentPhoto, data.castCertificate, data.tcCertificate,
                data.birthCertificate, data.optionalDoc, data.Aadhaarfront, data.Aadhaarback
            ];

            orphanedFiles.forEach(fileName => {
                if (fileName) {
                    const tempPath = path.join(tempFolder, fileName);
                    if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
                }
            });
        } catch (cleanupError) {
            console.error("Temp file cleanup failed:", cleanupError);
        }

        throw error;
    } finally {
        client.release();
    }
};


// ======================================================
// 5. DELETE STUDENT (Soft Delete)
// ======================================================

const deleteStudent = async (
    studentId,
    fkUserId
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Soft Delete Master
        const masterQuery = `
            UPDATE tbl_student_m

            SET
                fk_userid = $1,
                dt_updatedon = CURRENT_TIMESTAMP,
                b_isdelete = TRUE,
                c_status = FALSE

            WHERE
                pk_student_m = $2

            RETURNING
                pk_student_m AS studentid,
                v_admissionno AS admissionno
        `;

        const result = await client.query(masterQuery, [fkUserId, studentId]);

        if (result.rows.length === 0) {
            throw new Error("Student not found.");
        }

        const admissionNo = result.rows[0].admissionno;


        // Soft Delete Child
        const childQuery = `
            UPDATE tbl_student_c
            SET
                fk_userid = $1,
                dt_updatedon = CURRENT_TIMESTAMP,
                b_isdelete = TRUE
            WHERE
                fk_student_m = $2
        `;

        await client.query(childQuery, [fkUserId, studentId]);


        // Deactivate Login (matches admission no + Student role)

        const loginQuery = `
    UPDATE tbl_logininformation
    SET
        b_status = FALSE,
        dt_updatedon = CURRENT_TIMESTAMP
    WHERE
        v_username = $1
        AND fk_roleid = (
            SELECT pk_role_m
            FROM tbl_role_m
            WHERE v_rolename = 'Student'
        )
`;

        await client.query(loginQuery, [admissionNo]);


        await client.query("COMMIT");

        return result.rows[0];

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};


module.exports = {

    // getStudents,
    getStudentList,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent,
    getStudentDropdownByClass

};
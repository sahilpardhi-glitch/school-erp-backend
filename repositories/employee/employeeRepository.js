const pool = require("../../config/db");
const path = require("path");
const fs = require("fs");
// ======================================================
// 1. GENERATE EMPLOYEE CODE
// ======================================================
const generateEmployeeCode = async () => {
    const query = `
        SELECT 
            COALESCE(
                'EMP' || LPAD( (CAST(RIGHT(MAX(v_employeecode), 6) AS INTEGER) + 1)::TEXT, 6, '0' ),
                'EMP000001'
            ) AS "EMPCodeID"
        FROM tbl_employee_m;
    `;
    const result = await pool.query(query);
    return result.rows[0];
};
const getEmployeeDropdowns = async () => {
    const [
        departments, subdepartments, designations, nationalities, religions,
        countries, states, cities, classes, subjects
    ] = await Promise.all([
        pool.query(`SELECT pk_department_m AS id, v_department AS name FROM tbl_department_m WHERE b_isdelete = false ORDER BY v_department ASC`),
        pool.query(`SELECT pk_subdepartment_m AS id, v_subdepartment AS name FROM tbl_subdepartment_m WHERE b_isdelete = false ORDER BY v_subdepartment ASC`),
        pool.query(`SELECT pk_designation_m AS id, v_designation AS name FROM tbl_designation_m WHERE b_isdelete = false ORDER BY v_designation ASC`),
        pool.query(`SELECT pk_nationality_m AS id, v_nationality AS name FROM tbl_nationality_m WHERE b_isdelete = false ORDER BY v_nationality ASC`),
        pool.query(`SELECT pk_religion_m AS id, v_religion AS name FROM tbl_religion_m WHERE b_isdelete = false ORDER BY v_religion ASC`),
        
        // NEW QUERIES FOR COUNTRY, STATE, CITY, CLASS, SUBJECT
        pool.query(`SELECT pk_country_m AS id, v_country AS name FROM tbl_country_m WHERE b_isdelete = false ORDER BY v_country ASC`),
        pool.query(`SELECT pk_state_m AS id, v_state AS name, fk_country_m AS "countryId" FROM tbl_state_m WHERE b_isdelete = false ORDER BY v_state ASC`),
        pool.query(`SELECT pk_city_m AS id, v_city AS name, fk_state_m AS "stateId" FROM tbl_city_m WHERE b_isdelete = false ORDER BY v_city ASC`),
        pool.query(`SELECT pk_class_m AS id, v_classname AS name FROM tbl_class_m WHERE b_isdelete = false ORDER BY v_classname ASC`),
        pool.query(`SELECT pk_subject_m AS id, v_subjectname AS name FROM tbl_subject_m WHERE b_isdelete = false ORDER BY v_subjectname ASC`)
    ]);

    return {
        departments: departments.rows,
        subdepartments: subdepartments.rows,
        designations: designations.rows,
        nationalities: nationalities.rows,
        religions: religions.rows,
        countries: countries.rows,
        states: states.rows,
        cities: cities.rows,
        classes: classes.rows,
        subjects: subjects.rows
    };
};
// ======================================================
// 3. CREATE EMPLOYEE
// ======================================================
const createEmployee = async (data) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Safely extract file buffers if uploaded
        // TEMPORARILY COMMENTED OUT FILE BUFFERS
        // const photo = files?.photo ? files.photo[0].buffer : null;
        // const relievingLetter = files?.relievingLetter ? files.relievingLetter[0].buffer : null;
        // const degree = files?.degree ? files.degree[0].buffer : null;
        // const markSheet = files?.markSheet ? files.markSheet[0].buffer : null;
        // const salarySlip = files?.salarySlip ? files.salarySlip[0].buffer : null;

        // A helper function to prevent sending empty strings to numeric/date columns
      //  const data = (val) => (val === "" || val === undefined || val === "---Please Select---" || val === "---Select---") ? null : val;

        const insertQuery = `
            INSERT INTO tbl_employee_m
            (
                v_employeecode, dt_doj, v_cardno, 
                fk_departmentid, fk_subdepartment_m, fk_postid, 
                v_empcategory, fk_currentclassid, v_expertsubject,
                
                v_salutation, v_e_fname, v_e_mname, v_elname, 
                dt_dob, v_gender, v_maritalstatus, v_spousename, v_mothername,
                
                v_postaladdress1, fk_commcountry, fk_commstate, fk_postalcityid, n_postalzipcode, v_contactno,
                v_postaladdress2, fk_percountry, fk_perstate, fk_rescityid, n_reszipcode, v_emailid,
                
                v_adhaarno, v_pan, fk_nationality, fk_religionid,
                v_height, v_weight, v_bloodgrp, v_eyecolor, 
                v_permanandidremark, v_deseasedetail, d_currentsalary,fk_userid,
                -- TEMPORARILY COMMENTED OUT FILE COLUMNS
                -- b_photo, b_relievingletter, b_degree, b_marksheet, b_salaryslip,
                
                c_status, dt_createdon
            )
            VALUES
            (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
                $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
                $21, $22, $23, $24, $25, $26, $27, $28, $29, $30,
                $31, $32, $33, $34, $35, $36, $37, $38, $39, $40,
                 $41,$42,
                 -- TEMPORARILY COMMENTED OUT PLACEHOLDERS ($42 to $46)
                TRUE, CURRENT_TIMESTAMP
            )
            RETURNING pk_employeeid AS employeeid, v_employeecode AS employeecode
        `;

        const values = [
            // Employee Detail
            data.employeeCode, 
            data.dateOfJoining, 
            data.cardNumber,
            data.department,
            data.subdepartment,
            data.designation, // fk_postid
            data.employeeCategory,
            data.currentClass,
            data.expertSubject,

            // Personal Details
            data.salutation,
            data.firstName,
            data.middleName,
            data.lastName,
            data.dob,
            data.gender,
            data.maritalStatus,
            data.spouseName,
            data.motherName,

            // Contact Details (Present)
            data.presentAddress,
            data.presentCountry,
            data.presentState,
            data.presentCity,
            data.presentPincode,
            data.mobileNo,

            // Contact Details (Permanent)
            data.permAddress,
            data.permCountry,
            data.permState,
            data.permCity,
            data.permPincode,
            data.emailAddress,

            // Additional Details
            data.aadharNo,
            data.pan,
            data.nationality,
            data.religion,
            data.height,
            data.weight,
            data.bloodGroup,
            data.eyeColor,
            data.parmanandIdRemark,
            data.diseaseDetails,
            data.currentSalary,
            data.fkUserId ,
            // Files
            // TEMPORARILY COMMENTED OUT FILE VARIABLES
            // data(employeeData.employeePhoto),
            // data(employeeData.relievingLetter),
            // data(employeeData.degree),
            // data(employeeData.markSheet),
            // data(employeeData.salarySlip)
            // photo,
            // relievingLetter,
            // degree,
            // markSheet,
            // salarySlip
        ];

        const result = await client.query(insertQuery, values);
        const employeeid = result.rows[0].pk_employee_m || result.rows[0].employeeid; // <-- Ensure this variable exists!
        // -----------------------------------------------
        // 8. PHYSICAL FILE MOVING LOGIC
        // -----------------------------------------------
        const tempFolder = path.join(__dirname, `../../uploads/employee/temp`);
        const photoFolderPath = path.join(__dirname, `../../uploads/employee/${employeeid}/photos`);
        const documentFolderPath = path.join(__dirname, `../../uploads/employee/${employeeid}/documents`);
        // const aadharFolderPath = path.join(__dirname, `../../uploads/student/${newStudentId}/aadharcard`);
       //  const aadharFolderPath = path.join(__dirname, `../../uploads/student/${newStudentId}/aadharcard`);


        // Create specific directories only if respective files exist
        if (data.employeePhoto && !fs.existsSync(photoFolderPath)) fs.mkdirSync(photoFolderPath, { recursive: true });
        if ((data.relievingLetter || data.degree || data.markSheet || data.salarySlip) && !fs.existsSync(documentFolderPath)) fs.mkdirSync(documentFolderPath, { recursive: true });
      //  if ((data.Aadhaarfront || data.Aadhaarback) && !fs.existsSync(aadharFolderPath)) fs.mkdirSync(aadharFolderPath, { recursive: true });

        // Helper to safely move files
        const moveFile = (fileName, targetDir) => {
            if (!fileName) return;
            const oldPath = path.join(tempFolder, fileName);
            const newPath = path.join(targetDir, fileName);
            if (fs.existsSync(oldPath)) fs.renameSync(oldPath, newPath);
        };

        moveFile(data.employeePhoto, photoFolderPath);
        moveFile(data.relievingLetter, documentFolderPath);
        moveFile(data.degree, documentFolderPath);
        moveFile(data.markSheet, documentFolderPath);
        moveFile(data.salarySlip, documentFolderPath);
        // moveFile(data.Aadhaarfront, aadharFolderPath);
        // moveFile(data.Aadhaarback, aadharFolderPath);
        await client.query("COMMIT");
        
        return result.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
         try {
            const tempFolder = path.join(__dirname, `../../uploads/employee/temp`);
            const orphanedFiles = [
                data.employeePhoto, data.relievingLetter, data.degree,
                data.markSheet, data.salarySlip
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
// 4. GET ALL EMPLOYEES
// ======================================================
const getEmployees = async () => {
    // Joining with department and designation tables to get the text names instead of just IDs
    const query = `
        SELECT 
            e.pk_employeeid AS id, 
            e.v_employeecode AS "employeeCode",
            e.v_e_fname AS "firstName", 
            e.v_e_mname AS "middleName", 
            e.v_elname AS "lastName",
            e.v_contactno AS "mobileNo", 
            d.v_department AS department, 
            pos.v_designation AS designation
        FROM tbl_employee_m e
        LEFT JOIN tbl_department_m d ON e.fk_departmentid = d.pk_department_m
        LEFT JOIN tbl_designation_m pos ON e.fk_postid = pos.pk_designation_m
       WHERE e.b_isdelete = false  -- <--- FIXED HERE
        ORDER BY e.pk_employeeid DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// 5. GET EMPLOYEE BY ID (For Edit)
// ======================================================
const getEmployeeById = async (id) => {
    // Map the database columns back to your React frontend camelCase names
    const query = `
        SELECT 
            pk_employeeid AS id,
            v_employeecode AS "employeeCode",
            dt_doj AS "dateOfJoining",
            v_cardno AS "cardNumber",
            fk_departmentid AS department,
            fk_subdepartment_m AS subdepartment,
            fk_postid AS designation,
            v_empcategory AS "employeeCategory",
            fk_currentclassid AS "currentClass",
            v_expertsubject AS "expertSubject",
            v_salutation AS salutation,
            v_e_fname AS "firstName",
            v_e_mname AS "middleName",
            v_elname AS "lastName",
            dt_dob AS dob,
            v_gender AS gender,
            v_maritalstatus AS "maritalStatus",
            v_spousename AS "spouseName",
            v_mothername AS "motherName",
            v_postaladdress1 AS "presentAddress",
            fk_commcountry AS "presentCountry",
            fk_commstate AS "presentState",
            fk_postalcityid AS "presentCity",
            n_postalzipcode AS "presentPincode",
            v_contactno AS "mobileNo",
            v_postaladdress2 AS "permAddress",
            fk_percountry AS "permCountry",
            fk_perstate AS "permState",
            fk_rescityid AS "permCity",
            n_reszipcode AS "permPincode",
            v_emailid AS "emailAddress",
            v_adhaarno AS "aadharNo",
            v_pan AS pan,
            fk_nationality AS nationality,
            fk_religionid AS religion,
            v_height AS height,
            v_weight AS weight,
            
            v_bloodgrp AS "bloodGroup",
            v_eyecolor AS "eyeColor",
            v_permanandidremark AS "parmanandIdRemark",
            v_deseasedetail AS "diseaseDetails",
            d_currentsalary AS "currentSalary"
        FROM tbl_employee_m 
        WHERE pk_employeeid = $1 AND c_status = true
    `;
    const result = await pool.query(query, [id]);
   // return result.rows[0];
   const employee = result.rows[0];
    if (!employee) return null;

    // Read existing photo from uploads/employee/:id/photos
    const photosDir = path.join(__dirname, "../../uploads/employee", String(id), "photos");
    if (fs.existsSync(photosDir)) {
        const photos = fs.readdirSync(photosDir);
        if (photos.length > 0) {
            employee.employeePhoto = photos[0];
        }
    }

    // Read existing documents from uploads/employee/:id/documents
    const docsDir = path.join(__dirname, "../../uploads/employee", String(id), "documents");
    if (fs.existsSync(docsDir)) {
        const docs = fs.readdirSync(docsDir);
        employee.relievingLetter = docs.find((f) => f.startsWith("relievingLetter")) || null;
        employee.degree = docs.find((f) => f.startsWith("degree")) || null;
        employee.markSheet = docs.find((f) => f.startsWith("markSheet")) || null;
        employee.salarySlip = docs.find((f) => f.startsWith("salarySlip")) || null;
    }

    return employee;
};

// ======================================================
// 6. DELETE EMPLOYEE (Soft Delete)
// ======================================================
const deleteEmployee = async (id, fkUserId) => {
    const query = `
        UPDATE tbl_employee_m 
        SET b_isdelete = true, fk_userid = $2
        WHERE pk_employeeid = $1 
        RETURNING pk_employeeid
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};
// ======================================================
// UPDATE EMPLOYEE
// ======================================================
const updateEmployee = async (id, data) => {
     const client = await pool.connect();

    try {
        await client.query("BEGIN");
    // Helper to prevent sending empty strings to numeric/date columns
    
    const query = `
        UPDATE tbl_employee_m
        SET 
            dt_doj = $2, v_cardno = $3, 
            fk_departmentid = $4, fk_subdepartment_m = $5, fk_postid = $6, 
            v_empcategory = $7, fk_currentclassid = $8, v_expertsubject = $9,
            v_salutation = $10, v_e_fname = $11, v_e_mname = $12, v_elname = $13, 
            dt_dob = $14, v_gender = $15, v_maritalstatus = $16, v_spousename = $17, v_mothername = $18,
            v_postaladdress1 = $19, fk_commcountry = $20, fk_commstate = $21, fk_postalcityid = $22, n_postalzipcode = $23, v_contactno = $24,
            v_postaladdress2 = $25, fk_percountry = $26, fk_perstate = $27, fk_rescityid = $28, n_reszipcode = $29, v_emailid = $30,
            v_adhaarno = $31, v_pan = $32, fk_nationality = $33, fk_religionid = $34,
            v_height = $35, v_weight = $36, v_bloodgrp = $37, v_eyecolor = $38, 
            v_permanandidremark = $39, v_deseasedetail = $40, d_currentsalary = $41,
            fk_userid = $42 
        WHERE pk_employeeid = $1
        RETURNING pk_employeeid AS employeeid
    `;
    
    const values = [
        id,
        data.dateOfJoining, data.cardNumber,
        data.department, data.subdepartment, data.designation,
        data.employeeCategory, data.currentClass, data.expertSubject,
        data.salutation, data.firstName, data.middleName, data.lastName,
        data.dob, data.gender, data.maritalStatus, data.spouseName, data.motherName,
        data.presentAddress, data.presentCountry, data.presentState, data.presentCity, data.presentPincode, data.mobileNo,
        data.permAddress, data.permCountry, data.permState, data.permCity, data.permPincode, data.emailAddress,
        data.aadharNo, data.pan, data.nationality, data.religion,
        data.height, data.weight, data.bloodGroup, data.eyeColor,
        data.parmanandIdRemark, data.diseaseDetails, data.currentSalary,
        data.fkUserId
    ];

    const result = await pool.query(query, values);
    const employeeid = result.rows[0].pk_employee_m || result.rows[0].employeeid; // <-- Ensure this variable exists!
    // -----------------------------------------------
        // 3. PHYSICAL FILE MOVING LOGIC
        // -----------------------------------------------
        const tempFolder = path.join(__dirname, `../../uploads/employee/temp`);
        const photoFolderPath = path.join(__dirname, `../../uploads/employee/${employeeid}/photos`);
        const documentFolderPath = path.join(__dirname, `../../uploads/employee/${employeeid}/documents`);
        // const aadharFolderPath = path.join(__dirname, `../../uploads/student/aadharcard/${studentId}`);
       // const aadharFolderPath = path.join(__dirname, `../../uploads/student/${studentId}/aadharcard`);


        // Create folders only if there's a new file to move
        if (data.employeePhoto && !fs.existsSync(photoFolderPath)) fs.mkdirSync(photoFolderPath, { recursive: true });
        if ((data.relievingLetter || data.degree || data.markSheet || data.salarySlip) && !fs.existsSync(documentFolderPath)) fs.mkdirSync(documentFolderPath, { recursive: true });
        //if ((data.Aadhaarfront || data.Aadhaarback) && !fs.existsSync(aadharFolderPath)) fs.mkdirSync(aadharFolderPath, { recursive: true });

        // Helper to safely move files from temp to target
        const moveFile = (fileName, targetDir) => {
            if (!fileName) return;
            const oldPath = path.join(tempFolder, fileName);
            const newPath = path.join(targetDir, fileName);
            if (fs.existsSync(oldPath)) fs.renameSync(oldPath, newPath);
        };

        moveFile(data.employeePhoto, photoFolderPath);
        moveFile(data.relievingLetter, documentFolderPath);
        moveFile(data.degree, documentFolderPath);
        moveFile(data.markSheet, documentFolderPath);
        moveFile(data.salarySlip, documentFolderPath);
        // moveFile(data.Aadhaarfront, aadharFolderPath);
        // moveFile(data.Aadhaarback, aadharFolderPath);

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
            const tempFolder = path.join(__dirname, `../../uploads/employee/temp`);
            const orphanedFiles = [
                data.employeePhoto, data.relievingLetter, data.degree,
                data.markSheet, data.salarySlip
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
// GET INACTIVE EMPLOYEES (b_isdelete = true)
// ======================================================
const getInactiveEmployees = async () => {
    const query = `
        SELECT 
            e.pk_employeeid AS id, 
            e.v_employeecode AS "employeeCode",
            e.v_e_fname AS "firstName", 
            e.v_e_mname AS "middleName", 
            e.v_elname AS "lastName",
            e.v_contactno AS "mobileNo", 
            d.v_department AS department, 
            pos.v_designation AS designation
        FROM tbl_employee_m e
        LEFT JOIN tbl_department_m d ON e.fk_departmentid = d.pk_department_m
        LEFT JOIN tbl_designation_m pos ON e.fk_postid = pos.pk_designation_m
        WHERE e.b_isdelete = true
        ORDER BY e.pk_employeeid DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// ======================================================
// REJOIN EMPLOYEE (Set b_isdelete = false)
// ======================================================
const rejoinEmployee = async (id, fkUserId) => {
    const query = `
        UPDATE tbl_employee_m 
        SET b_isdelete = false, fk_userid = $2
        WHERE pk_employeeid = $1 
        RETURNING pk_employeeid
    `;
    const result = await pool.query(query, [id, fkUserId]);
    return result.rows[0];
};
// ======================================================
// EXPORT
// ======================================================
module.exports = {
    generateEmployeeCode,
    getEmployeeDropdowns,
    createEmployee,
    getEmployees,        // <-- Newly added
    getEmployeeById,     // <-- Newly added
    deleteEmployee ,      // <-- Newly added
    updateEmployee,
    getInactiveEmployees, // <-- Add this
    rejoinEmployee        // <-- Add this
};
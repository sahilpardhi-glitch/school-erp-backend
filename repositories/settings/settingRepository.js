const pool = require("../../config/db");
const fs = require("fs");
const path = require("path");

// Safely converts empty strings from the frontend to NULL for the database
const parseNull = (val) => (val === "" || val === "null" || val === undefined || val === "---Select---" || val === "--Select--") ? null : val;

const getSettings = async () => {
    const query = `
        SELECT 
            s.Pk_SettingId AS id,
            s.V_Name AS "schoolName",
            s.V_Address AS address,
            s.V_Email AS email,
            s.V_Website AS website,
            s.V_PhoneNo AS phone,
            s.V_MobileNo AS mobile,
            s.V_AffilationNo AS "affiliationNumber",
            s.V_ContactPerson AS "contactPersonName",
            s.V_ContactPersonNo AS "contactPersonNo",
            
            -- 👉 FIX: Fetch the actual City name from the joined table
            s.Fk_City AS "cityId",
            city.v_city AS "cityName",
            city.fk_state_m AS "stateId",
            state.fk_country_m AS "countryId",
            
            s.V_GeneralRegNom AS "generalRegNo",
            s.V_SchoolPermissionNo AS "permissionNo",
            TO_CHAR(s.Dt_PermissionDate, 'YYYY-MM-DD') AS "permissionDate",
            s.V_Board AS board,
            s.V_Medium AS medium,
            s.V_UDiseNumber AS "uDiseNumber",
            s.C_Status AS status,
            s.V_logo AS logo,
            s.V_tcheader AS "tcHeader"
        FROM Tbl_Setting s
        LEFT JOIN tbl_city_m city ON s.Fk_City = city.pk_city_m
        LEFT JOIN tbl_state_m state ON city.fk_state_m = state.pk_state_m
        WHERE s.B_IsDelete = false 
        ORDER BY s.Pk_SettingId DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

const getSettingById = async (id) => {
    const query = `
        SELECT 
            s.Pk_SettingId AS id,
            s.V_Name AS "schoolName",
            s.V_Address AS address,
            s.V_Email AS email,
            s.V_Website AS website,
            s.V_PhoneNo AS phone,
            s.V_MobileNo AS mobile,
            s.V_AffilationNo AS "affiliationNumber",
            s.V_ContactPerson AS "contactPersonName",
            s.V_ContactPersonNo AS "contactPersonNo",
            
            -- 👉 FIX: Fetch City, State, and Country IDs so the Edit modal populates correctly
            s.Fk_City AS "cityId",
            city.v_city AS "cityName",
            city.fk_state_m AS "stateId",
            state.fk_country_m AS "countryId",

            s.V_GeneralRegNom AS "generalRegNo",
            s.V_SchoolPermissionNo AS "permissionNo",
            TO_CHAR(s.Dt_PermissionDate, 'YYYY-MM-DD') AS "permissionDate",
            s.V_Board AS board,
            s.V_Medium AS medium,
            s.V_UDiseNumber AS "uDiseNumber",
            s.C_Status AS status,
            s.V_logo AS logo,
            s.V_tcheader AS "tcHeader"
        FROM Tbl_Setting s
        LEFT JOIN tbl_city_m city ON s.Fk_City = city.pk_city_m
        LEFT JOIN tbl_state_m state ON city.fk_state_m = state.pk_state_m
        WHERE s.Pk_SettingId = $1 AND s.B_IsDelete = false
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

const createSetting = async (data, files) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const logoName = files?.logo ? files.logo[0].filename : null;

        const insertQuery = `
            INSERT INTO Tbl_Setting (
                V_Name, V_Address, V_Email, V_Website, V_PhoneNo, V_MobileNo,
                V_AffilationNo, V_ContactPerson, V_ContactPersonNo, Fk_City,
                V_GeneralRegNom, V_SchoolPermissionNo, Dt_PermissionDate,
                V_Board, V_Medium, V_UDiseNumber, C_Status, V_logo, Fk_UserId,
                Dt_CreateOn, B_IsDelete
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19,
                CURRENT_TIMESTAMP, FALSE
            ) RETURNING Pk_SettingId AS id
        `;

        const values = [
            parseNull(data.schoolName), parseNull(data.address), parseNull(data.email),
            parseNull(data.website), parseNull(data.phone), parseNull(data.mobile),
            parseNull(data.affiliationNumber), parseNull(data.contactPersonName),
            parseNull(data.contactPersonNo), parseNull(data.city),
            parseNull(data.generalRegNo), parseNull(data.permissionNo), parseNull(data.permissionDate),
            parseNull(data.board), parseNull(data.medium), parseNull(data.uDiseNumber),
            data.status === 'true' || data.status === true, 
            logoName, parseNull(data.fkUserId)
        ];

        const result = await client.query(insertQuery, values);
        
        // 👉 SAFE PHYSICAL FILE MOVING LOGIC
        const rootDir = process.cwd(); 
        const tempFolder = path.join(rootDir, "uploads", "school", "temp");
        const finalFolder = path.join(rootDir, "uploads", "school");

        if (!fs.existsSync(finalFolder)) fs.mkdirSync(finalFolder, { recursive: true });

        if (logoName) {
            const oldPath = path.join(tempFolder, logoName);
            const newPath = path.join(finalFolder, logoName);
            if (fs.existsSync(oldPath)) {
                fs.copyFileSync(oldPath, newPath);
                fs.unlinkSync(oldPath);
            }
        }

        await client.query("COMMIT");
        return result.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        if (files?.logo?.[0]?.filename) {
            const tempPath = path.join(process.cwd(), "uploads", "school", "temp", files.logo[0].filename);
            if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
        }
        throw error;
    } finally {
        client.release();
    }
};

const updateSetting = async (id, data, files) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const logoName = files?.logo ? files.logo[0].filename : null;

        let fileSql = "";
        let valuesCounter = 19;
        let values = [
            parseNull(data.schoolName), parseNull(data.address), parseNull(data.email),
            parseNull(data.website), parseNull(data.phone), parseNull(data.mobile),
            parseNull(data.affiliationNumber), parseNull(data.contactPersonName),
            parseNull(data.contactPersonNo), parseNull(data.city),
            parseNull(data.generalRegNo), parseNull(data.permissionNo), parseNull(data.permissionDate),
            parseNull(data.board), parseNull(data.medium), parseNull(data.uDiseNumber),
            data.status === 'true' || data.status === true, parseNull(data.fkUserId)
        ];

        if (logoName) { 
            fileSql += `, V_logo = $${valuesCounter++}`; 
            values.push(logoName); 
        }
        
        values.push(id); // Final parameter is ID

        const updateQuery = `
            UPDATE Tbl_Setting SET 
                V_Name=$1, V_Address=$2, V_Email=$3, V_Website=$4, V_PhoneNo=$5, V_MobileNo=$6,
                V_AffilationNo=$7, V_ContactPerson=$8, V_ContactPersonNo=$9, Fk_City=$10,
                V_GeneralRegNom=$11, V_SchoolPermissionNo=$12, Dt_PermissionDate=$13,
                V_Board=$14, V_Medium=$15, V_UDiseNumber=$16, C_Status=$17, Fk_UserId=$18, 
                Dt_UpdateOn=CURRENT_TIMESTAMP
                ${fileSql}
            WHERE Pk_SettingId = $${valuesCounter}
            RETURNING Pk_SettingId AS id
        `;

        const result = await client.query(updateQuery, values);

        // 👉 SAFE PHYSICAL FILE MOVING LOGIC
        if (logoName) {
            const rootDir = process.cwd(); 
            const tempFolder = path.join(rootDir, "uploads", "school", "temp");
            const finalFolder = path.join(rootDir, "uploads", "school");

            if (!fs.existsSync(finalFolder)) fs.mkdirSync(finalFolder, { recursive: true });

            const oldPath = path.join(tempFolder, logoName);
            const newPath = path.join(finalFolder, logoName);
            if (fs.existsSync(oldPath)) {
                fs.copyFileSync(oldPath, newPath);
                fs.unlinkSync(oldPath);
            }
        }

        await client.query("COMMIT");
        return result.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        if (files?.logo?.[0]?.filename) {
            const tempPath = path.join(process.cwd(), "uploads", "school", "temp", files.logo[0].filename);
            if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
        }
        throw error;
    } finally {
        client.release();
    }
};

const deleteSetting = async (id, fkUserId) => {
    const query = `
        UPDATE Tbl_Setting 
        SET B_IsDelete = true, Fk_UserId = $2, Dt_UpdateOn = CURRENT_TIMESTAMP 
        WHERE Pk_SettingId = $1
    `;
    return await pool.query(query, [id, fkUserId]);
};

module.exports = { getSettings, getSettingById, createSetting, updateSetting, deleteSetting };
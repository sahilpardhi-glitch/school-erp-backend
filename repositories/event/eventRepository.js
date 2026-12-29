const pool = require("../../config/db");
const fs = require("fs");
const path = require("path");
// Helper to prevent sending empty strings to numeric/date columns
const parseNull = (val) => (val === "" || val === "null" || val === undefined || val === "---Please Select---" || val === "---Select---") ? null : val;

// ======================================================
// 1. GET ALL DROPDOWNS (Session & Classes)
// ======================================================
const getEventDropdowns = async () => {
    // Assuming tbl_session_m holds academic years and tbl_class_m holds classes
    const [sessions, classes] = await Promise.all([
        pool.query(`SELECT pk_session_m AS id, CONCAT(dt_startyear, '--', dt_endyear) AS name FROM tbl_session_m WHERE b_isdelete = false ORDER BY pk_session_m ASC`),
        pool.query(`SELECT pk_class_m AS id, v_classname AS name FROM tbl_class_m WHERE b_isdelete = false ORDER BY v_classname ASC`)
    ]);

    return {
        sessions: sessions.rows,
        classes: classes.rows
    };
};

// ======================================================
// CREATE EVENT
// ======================================================
const createEvent = async (eventData, files) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

     // 👉 Extract all filenames and join them with a comma
        const imageNames = files?.images ? files.images.map(file => file.filename).join(',') : null;
        const videoNames = files?.videos ? files.videos.map(file => file.filename).join(',') : null;
        // 👉 2. Update the query to include the file columns (e.g., b_image, b_video)
        const insertQuery = `
            INSERT INTO tbl_event_m
            (
                b_to_all, v_academicyear, v_eventname, dt_fromdate, dt_todate, 
                v_description, j_classes, fk_userid, c_status, b_isdelete, dt_createdon,
                b_image, b_video 
            )
            VALUES  
            (
                $1, $2, $3, $4, $5, $6, $7, $8, TRUE, FALSE, CURRENT_TIMESTAMP,
                $9, $10
            )
            RETURNING pk_eventid AS eventid, v_eventname AS eventname
        `;

        const values = [
            eventData.toAll === 'true' || eventData.toAll === true, 
            parseNull(eventData.academicYear),
            parseNull(eventData.eventName),
            parseNull(eventData.fromDate),
            parseNull(eventData.toDate),
            parseNull(eventData.description),
            eventData.classes, 
            parseNull(eventData.fkUserId),
            imageNames, // $9 -> Saves something like 'images-1698342412-12345.jpg'
            videoNames  // $10
        ];

        const result = await client.query(insertQuery, values);
        const newEventId = result.rows[0].eventid;
        const acYear = eventData.academicYear;

        // 👉 3. Create the custom folder path (uploads/events/2023-2024/1)
        // __dirname points to the 'repositories/event' folder, so we go up two levels ('../../') to reach the root
        const finalFolderPath = path.join(__dirname, `../../uploads/events/${acYear}/${newEventId}`);

        // If a file was uploaded, create the exact academicYear/eventID folder
        if (imageNames || videoNames) {
            if (!fs.existsSync(finalFolderPath)) {
                fs.mkdirSync(finalFolderPath, { recursive: true });
            }
        }
        // 👉 4. Move ALL uploaded Images from 'temp' to the new folder
        if (files?.images) {
            files.images.forEach(file => {
                const oldImagePath = file.path;
                const newImagePath = path.join(finalFolderPath, file.filename);
                fs.renameSync(oldImagePath, newImagePath);
            });
        }

        // 👉 5. Move ALL uploaded Videos from 'temp' to the new folder
        if (files?.videos) {
            files.videos.forEach(file => {
                const oldVideoPath = file.path;
                const newVideoPath = path.join(finalFolderPath, file.filename);
                fs.renameSync(oldVideoPath, newVideoPath);
            });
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
// 3. GET ALL EVENTS
// ======================================================
const getEvents = async () => {
    const query = `
        SELECT 
            pk_eventid AS id, 
            v_eventname AS name,
            v_description AS desc, 
            TO_CHAR(dt_fromdate, 'DD/MM/YYYY') AS "fromDate", 
            TO_CHAR(dt_todate, 'DD/MM/YYYY') AS "toDate",
            j_classes AS classes,
            b_to_all AS "toAll",
            v_academicyear AS academicyear, -- 👉 Added this
            b_image AS image,               -- 👉 Added this
            b_video AS video                -- 👉 Added this
        FROM tbl_event_m
        WHERE b_isdelete = false
        ORDER BY pk_eventid DESC
    `;
    const result = await pool.query(query);
    return result.rows;
};

// // ======================================================
// // 4. DELETE EVENT (Soft Delete)
// // ======================================================
// const deleteEvent = async (id, fkUserId) => {
//     const query = `
//         UPDATE tbl_event_m 
//         SET b_isdelete = true, fk_userid = $2
//         WHERE pk_eventid = $1 
//         RETURNING pk_eventid
//     `;
//     const result = await pool.query(query, [id, fkUserId]);
//     return result.rows[0];
// };

// Make sure you have fs and path imported at the top of your file!
// const fs = require("fs");
// const path = require("path");

// ======================================================
// 4. DELETE EVENT (Soft Delete DB + Hard Delete Files)
// ======================================================
const deleteEvent = async (id, fkUserId) => {
    // 👉 1. Update the DB, but RETURN the academic year so we know where the folder is
    const query = `
        UPDATE tbl_event_m 
        SET b_isdelete = true, fk_userid = $2
        WHERE pk_eventid = $1 
        RETURNING pk_eventid, v_academicyear
    `;
    const result = await pool.query(query, [id, fkUserId]);

    // 👉 2. If the database update was successful, delete the physical files
    if (result.rowCount > 0) {
        const deletedEvent = result.rows[0];
        const acYear = deletedEvent.v_academicyear;
        const eventId = deletedEvent.pk_eventid;

        if (acYear && eventId) {
            // Construct the path: e.g., uploads/events/2023-2024/1
            const folderPath = path.join(__dirname, `../../uploads/events/${acYear}/${eventId}`);

            // 👉 3. Check if the folder exists, then safely delete it and everything inside it
            if (fs.existsSync(folderPath)) {
                fs.rmSync(folderPath, { recursive: true, force: true });
            }
        }
    }

    return result.rows[0];
};
module.exports = {
    getEventDropdowns,
    createEvent,
    getEvents,
    deleteEvent
};
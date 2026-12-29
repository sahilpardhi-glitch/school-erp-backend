const express = require("express");
const router = express.Router();

const eventController = require("../../controllers/event/eventController");

// 👉 1. Import from your existing uploadMiddleware.js file
const dynamicUpload = require("../../middleware/uploadMiddleware.js");

// 👉 2. Call dynamicUpload and pass the folder name where files should go
// IMPORTANT: Make sure you create a folder named "events" inside your "uploads" folder!
const upload = dynamicUpload("events/temp");

// 👉 3. Setup fields
const cpUpload = upload.fields([
    { name: 'images', maxCount: 10 },
    { name: 'videos', maxCount: 10 }
]);

// ======================================================
// GET MASTER DROPDOWNS (Sessions & Classes)
// ======================================================
router.get("/dropdowns/list", eventController.getEventDropdowns);

// ======================================================
// GET ALL EVENTS
// ======================================================
router.get("/", eventController.getEvents);

// ======================================================
// CREATE EVENT (With File Uploads)
// ======================================================
router.post("/", cpUpload, eventController.createEvent);

// ======================================================
// DELETE EVENT
// ======================================================
router.delete("/:id", eventController.deleteEvent);

module.exports = router;
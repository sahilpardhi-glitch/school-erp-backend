const express = require("express");

const router = express.Router();

const {
    getSessions,
    getSessionById,
    createSession,
    updateSession,
    deleteSession,
    getSessionDropdown
} = require("../../controllers/Settings/academicMasters/sessionController");


// ======================================================
// GET ALL SESSIONS
// GET /api/session
// ======================================================

router.get(
    "/",
    getSessions
);


// ======================================================
// GET SESSION DROPDOWN
// GET /api/session/dropdown/list
// ======================================================

router.get(
    "/dropdown/list",
    getSessionDropdown
);


// ======================================================
// GET SESSION BY ID
// GET /api/session/:id
// ======================================================

router.get(
    "/:id",
    getSessionById
);


// ======================================================
// CREATE SESSION
// POST /api/session
// ======================================================

router.post(
    "/",
    createSession
);


// ======================================================
// UPDATE SESSION
// PUT /api/session/:id
// ======================================================

router.put(
    "/:id",
    updateSession
);


// ======================================================
// DELETE SESSION
// DELETE /api/session/:id
// ======================================================

router.delete(
    "/:id",
    deleteSession
);


module.exports = router;
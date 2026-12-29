const express = require("express");

const router = express.Router();

const stateController = require(
    "../../controllers/Settings/locationmasters/stateController"
);

// ======================================================
// GET ALL STATES
// ======================================================

router.get("/", stateController.getStates);

// ======================================================
// GET STATES BY COUNTRY
// IMPORTANT: Keep this BEFORE /:id
// ======================================================

router.get(
    "/country/:countryId",
    stateController.getStatesByCountry
);



// ======================================================
// GET STATE BY ID
// ======================================================

router.get("/:id", stateController.getStateById);


// ======================================================
// CREATE STATE
// ======================================================

router.post("/", stateController.createState);

// ======================================================
// UPDATE STATE
// ======================================================

router.put("/:id", stateController.updateState);


// ======================================================
// DELETE STATE
// ======================================================

router.delete("/:id", stateController.deleteState);

module.exports = router;
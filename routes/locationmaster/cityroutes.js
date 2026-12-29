const express = require("express");
const router = express.Router();

const cityController = require(
    "../../controllers/Settings/locationmasters/cityController"
);


// ======================================================
// 1. GET ALL CITIES
// ======================================================
router.get(
    "/",
    cityController.getCities
);

// ======================================================
// 2. GET CITIES BY STATE (Cascading Dropdown)
// IMPORTANT: Keep this BEFORE /:id
// ======================================================
router.get(
    "/state/:stateId",
    cityController.getCitiesByState
);

// ======================================================
// 3. GET CITY BY ID
// ======================================================
router.get(
    "/:id",
    cityController.getCityById
);

// ======================================================
// 4. CREATE CITY
// ======================================================
router.post(
    "/",
    cityController.createCity
);

// ======================================================
// 5. UPDATE CITY
// ======================================================
router.put(
    "/:id",
    cityController.updateCity
);

// ======================================================
// 6. DELETE CITY
// ======================================================
router.delete(
    "/:id",
    cityController.deleteCity
);

module.exports = router;
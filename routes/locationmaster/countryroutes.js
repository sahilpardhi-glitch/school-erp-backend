const express = require("express");

const router = express.Router();

const countryController = require(
    "../../controllers/Settings/locationmasters/countryController"
);


// ======================================================
// COUNTRY DROPDOWN
// ======================================================

router.get(
    "/dropdown/list",
    countryController.getCountryDropdown
);


// ======================================================
// GET ALL COUNTRIES
// ======================================================

router.get(
    "/",
    countryController.getCountries
);


// ======================================================
// GET COUNTRY BY ID
// ======================================================

router.get(
    "/:id",
    countryController.getCountryById
);


// ======================================================
// CREATE COUNTRY
// ======================================================

router.post(
    "/",
    countryController.createCountry
);


// ======================================================
// UPDATE COUNTRY
// ======================================================

router.put(
    "/:id",
    countryController.updateCountry
);


// ======================================================
// DELETE COUNTRY
// ======================================================

router.delete(
    "/:id",
    countryController.deleteCountry
);


module.exports = router;
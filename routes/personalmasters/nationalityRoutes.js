const express = require("express");
const router = express.Router();

// I fixed the path on this line!
const nationalityController = require("../../controllers/Settings/personalmasters/nationalityController.js");

// Define all the routes and map them to the controller functions
router.get("/", nationalityController.getNationalities);
router.get("/dropdown", nationalityController.getNationalityDropdown); // Note: put specific routes like /dropdown before /:id
router.get("/:id", nationalityController.getNationalityById);
router.post("/", nationalityController.createNationality);
router.put("/:id", nationalityController.updateNationality);
router.delete("/:id", nationalityController.deleteNationality);

module.exports = router;
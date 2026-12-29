const express = require("express");
const router = express.Router();

const religionController = require("../../controllers/Settings/personalmasters/religionController.js");

// Define all the routes and map them to the controller functions
router.get("/", religionController.getReligions);
router.get("/dropdown", religionController.getReligionDropdown);
router.get("/:id", religionController.getReligionById);
router.post("/", religionController.createReligion);
router.put("/:id", religionController.updateReligion);
router.delete("/:id", religionController.deleteReligion);

module.exports = router;
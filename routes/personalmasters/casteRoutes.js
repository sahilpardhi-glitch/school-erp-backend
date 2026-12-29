const express = require("express");
const router = express.Router();

const casteController = require("../../controllers/Settings/personalmasters/casteController.js");

// Define all the routes and map them to the controller functions
router.get("/", casteController.getCastes);
router.get("/dropdown", casteController.getCasteDropdown);
router.get("/:id", casteController.getCasteById);
router.post("/", casteController.createCaste);
router.put("/:id", casteController.updateCaste);
router.delete("/:id", casteController.deleteCaste);

module.exports = router;
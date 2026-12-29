const express = require("express");
const router = express.Router();

const monthController = require("../../../controllers/transport/month/monthController.js"); // Adjust path

// Define all the routes and map them to the controller functions
router.get("/", monthController.getMonths);
router.get("/dropdown", monthController.getMonthDropdown);
router.get("/:id", monthController.getMonthById);
router.post("/", monthController.createMonth);
router.put("/:id", monthController.updateMonth);
router.delete("/:id", monthController.deleteMonth);

module.exports = router;
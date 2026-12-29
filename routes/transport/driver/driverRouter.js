const express = require("express");
const router = express.Router();

const driverController = require("../../../controllers/transport/driver/driverController"); // Adjust path

// Define all the routes and map them to the controller functions
router.get("/", driverController.getDrivers);
router.get("/:id", driverController.getDriverById);
router.post("/", driverController.createDriver);
router.put("/:id", driverController.updateDriver);
router.delete("/:id", driverController.deleteDriver);

module.exports = router;
const express = require("express");
const router = express.Router();

const vehicletimingController = require("../../../controllers/transport/vehicletiming/vehicletimingController"); // Adjust path

// Define all the routes and map them to the controller functions
router.get("/", vehicletimingController.getVehicleTimings);
router.get("/:id", vehicletimingController.getVehicleTimingById);
router.post("/", vehicletimingController.createVehicleTiming);
router.put("/:id", vehicletimingController.updateVehicleTiming);
router.delete("/:id", vehicletimingController.deleteVehicleTiming);

module.exports = router;
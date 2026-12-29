const express = require("express");
const router = express.Router();

const vehicleController = require("../../../controllers/transport/vehicle/vehicleController"); // Adjust path if needed

// ======================================================
// GET ALL MASTER DROPDOWNS FOR ADD VEHICLE FORM
// ======================================================
router.get("/dropdowns/list", vehicleController.getVehicleDropdowns);

// ======================================================
// GET ALL VEHICLES
// ======================================================
router.get("/", vehicleController.getVehicles);

// ======================================================
// CREATE VEHICLE
// ======================================================
router.post("/", vehicleController.createVehicle);

// ======================================================
// GET VEHICLE BY ID
// ======================================================
router.get("/:id", vehicleController.getVehicleById);

// ======================================================
// UPDATE VEHICLE
// ======================================================
router.put("/:id", vehicleController.updateVehicle);

// ======================================================
// DELETE VEHICLE
// ======================================================
router.delete("/:id", vehicleController.deleteVehicle);

module.exports = router;
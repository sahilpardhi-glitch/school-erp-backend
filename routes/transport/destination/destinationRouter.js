const express = require("express");
const router = express.Router();

const destinationController = require("../../../controllers/transport/destination/destinationController"); // Adjust path

// Define all the routes and map them to the controller functions
router.get("/", destinationController.getDestinations);
router.get("/:id", destinationController.getDestinationById);
router.post("/", destinationController.createDestination);
router.put("/:id", destinationController.updateDestination);
router.delete("/:id", destinationController.deleteDestination);

module.exports = router;
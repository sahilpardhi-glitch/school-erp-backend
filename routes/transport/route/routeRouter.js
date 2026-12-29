const express = require("express");
const router = express.Router();

const routeController = require("../../../controllers/transport/route/routeController"); // Adjust path


router.get("/dropdowns/list", routeController.getRouteDropdowns);
router.get("/", routeController.getRoutes);
router.get("/:id", routeController.getRouteById);
router.post("/", routeController.createRoute);
router.put("/:id", routeController.updateRoute);
router.delete("/:id", routeController.deleteRoute);
router.get("/dropdowns/list_r", routeController.getRouteDropdown);

module.exports = router;
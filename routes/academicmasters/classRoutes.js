const express = require("express");
const router = express.Router();
const classController = require(
    "../../controllers/Settings/academicMasters/classController"
);

// ======================================================
// ROUTES
// ======================================================

// Dropdown route must go BEFORE /:id
router.get("/dropdown/list", classController.getClassDropdown);

router.get("/", classController.getClasses);

router.get("/:id", classController.getClassById);

router.post("/", classController.createClass);

router.put("/:id", classController.updateClass);

router.delete("/:id", classController.deleteClass);


module.exports = router;
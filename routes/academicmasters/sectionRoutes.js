const express = require("express");
const router = express.Router();
const sectionController = require("../../controllers/Settings/academicMasters/sectionController");

router.get("/dropdown/list", sectionController.getSectionDropdown);
router.get("/", sectionController.getSections);
router.get("/:id", sectionController.getSectionById);
router.post("/", sectionController.createSection);
router.put("/:id", sectionController.updateSection);
router.delete("/:id", sectionController.deleteSection);

module.exports = router;
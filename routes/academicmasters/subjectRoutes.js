const express = require("express");
const router = express.Router();
const subjectController = require("../../controllers/Settings/academicMasters/subjectController");

router.get("/dropdown", subjectController.getSubjectDropdown);
router.get("/", subjectController.getSubjects);
router.get("/:id", subjectController.getSubjectById);
router.post("/", subjectController.createSubject);
router.put("/:id", subjectController.updateSubject);
router.delete("/:id", subjectController.deleteSubject);

module.exports = router;
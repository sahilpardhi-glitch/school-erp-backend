const express = require(
    "express"
);

const router = express.Router();

const courseController = require(
    "../../controllers/Settings/academicMasters/courseController"
);


// ======================================================
// ROUTES
// ======================================================


// Dropdown route must go BEFORE /:id to prevent "dropdown" being read as an ID
router.get(
    "/dropdown/list",
    courseController.getCourseDropdown
);


router.get(
    "/",
    courseController.getCourses
);


router.get(
    "/:id",
    courseController.getCourseById
);


router.post(
    "/",
    courseController.createCourse
);


router.put(
    "/:id",
    courseController.updateCourse
);


router.delete(
    "/:id",
    courseController.deleteCourse
);

module.exports = router;
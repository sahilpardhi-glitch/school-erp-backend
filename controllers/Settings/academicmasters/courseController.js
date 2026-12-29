const courseService = require(
    "../../../services/Settings/academicMasters/courseservice"
);


// ======================================================
// GET ALL COURSES
// ======================================================

const getCourses = async (req, res) => {

    try {

        const data =
            await courseService.getCourses();


        res.json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Get Courses Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });
    }
};


// ======================================================
// GET COURSE BY ID
// ======================================================

const getCourseById = async (req, res) => {

    try {

        const { id } = req.params;


        const data =
            await courseService.getCourseById(id);


        res.json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Get Course By ID Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });
    }
};


// ======================================================
// CREATE COURSE
// ======================================================

const createCourse = async (req, res) => {

    try {

        const data =
            await courseService.createCourse(
                req.body
            );


        res.status(201).json({

            success: true,

            message:
                "Course inserted successfully!",

            data: data

        });

    } catch (error) {

        console.error(
            "Create Course Error:",
            error
        );


        res.status(400).json({

            success: false,

            message: error.message

        });
    }
};


// ======================================================
// UPDATE COURSE
// ======================================================

const updateCourse = async (req, res) => {

    try {

        const { id } = req.params;


        const data =
            await courseService.updateCourse(
                id,
                req.body
            );


        res.json({

            success: true,

            message:
                "Course updated successfully!",

            data: data

        });

    } catch (error) {

        console.error(
            "Update Course Error:",
            error
        );


        res.status(400).json({

            success: false,

            message: error.message

        });
    }
};


// ======================================================
// DELETE COURSE (courseController.js)
// ======================================================
const deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        // Extract fkUserId strictly (Removed || 1)
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
             return res.status(400).json({
                 success: false,
                 message: "User ID is required to delete."
             });
        }

        const data = await courseService.deleteCourse(id, fkUserId);

        res.json({
            success: true,
            message: "Course deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Course Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// DROPDOWN
// ======================================================

const getCourseDropdown = async (
    req,
    res
) => {

    try {

        const data =
            await courseService.getCourseDropdown();


        res.json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Course Dropdown Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });
    }
};


module.exports = {

    getCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    getCourseDropdown

};
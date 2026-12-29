const courseRepository = require(
    "../../../repositories/settings/academicmasters/courserepository"
);


// ======================================================
// GET ALL COURSES
// ======================================================

const getCourses = async () => {

    return await courseRepository.getCourses();

};


// ======================================================
// GET COURSE BY ID
// ======================================================

const getCourseById = async (id) => {

    return await courseRepository.getCourseById(id);

};


// ======================================================
// CREATE COURSE
// ======================================================

const createCourse = async (courseData) => {

    return await courseRepository.createCourse(
        courseData
    );

};


// ======================================================
// UPDATE COURSE
// ======================================================

const updateCourse = async (id, courseData) => {

    return await courseRepository.updateCourse(
        id,
        courseData
    );

};


// ======================================================
// DELETE COURSE
// ======================================================

// const deleteCourse = async (id, fkUserId) => {

//     return await courseRepository.deleteCourse(
//         id,
//         fkUserId
//     );

// };
// ======================================================
// DELETE COURSE
// ======================================================

const deleteCourse = async (id, fkUserId = 1) => {

    return await courseRepository.deleteCourse(
        id,
        fkUserId
    );

};


// ======================================================
// COURSE DROPDOWN
// ======================================================

const getCourseDropdown = async () => {

    return await courseRepository.getCourseDropdown();

};


// ======================================================
// EXPORT ALL FUNCTIONS
// ======================================================

module.exports = {

    getCourses,

    getCourseById,

    createCourse,

    updateCourse,

    deleteCourse,

    getCourseDropdown

};
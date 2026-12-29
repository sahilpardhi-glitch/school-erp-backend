const studentRepository = require(
    "../../repositories/student/studentRepository"
);

const enquiryRepository = require(
    "../../repositories/enquiryRepository"
);


// ======================================================
// 1. SEARCH ENQUIRY
// ======================================================

const searchEnquiryForAdmission = async (
    enquiryNo
) => {

    return await enquiryRepository.getEnquiryByNumber(
        enquiryNo
    );

};


// ======================================================
// 2. GET ALL STUDENTS
// ======================================================

const getStudents = async () => {

    return await studentRepository.getStudents();

};


const getStudentList = async (classId) => {
    // Aur yeh Repository ki query ko call karega
    return await studentRepository.getStudentList(classId);
}
// ======================================================
// 3. GET STUDENT BY ID
// ======================================================

const getStudentById = async (
    studentId
) => {

    return await studentRepository.getStudentById(
        studentId
    );

};

// ======================================================
// 3. GET STUDENT BY Class and Session
// ======================================================
const getStudentDropdownByClass = async (classId, sessionId) => {
    if (!classId || !sessionId) {
        throw new Error("classId ID and Session ID are required.");
    }
    return await studentRepository.getStudentDropdownByClass(classId, sessionId);
};


// ======================================================
// 4. CREATE STUDENT
// ======================================================

const createStudent = async (
    studentData
) => {

    return await studentRepository.createStudent(
        studentData
    );

};


// ======================================================
// 5. UPDATE STUDENT
// ======================================================

const updateStudent = async (
    studentId,
    studentData
) => {

    return await studentRepository.updateStudent(
        studentId,
        studentData
    );

};


// ======================================================
// 6. DELETE STUDENT
// ======================================================

const deleteStudent = async (
    studentId,
    fkUserId
) => {

    return await studentRepository.deleteStudent(
        studentId,
        fkUserId
    );

};


// ======================================================
// EXPORTS
// ======================================================

module.exports = {

    searchEnquiryForAdmission,
    getStudents,
    getStudentById,
    getStudentDropdownByClass,
    createStudent,
    updateStudent,
    deleteStudent,
    getStudentList

};
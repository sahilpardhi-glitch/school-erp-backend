const sessionRepository = require(
    "../../../repositories/settings/academicmasters/sessionrepository"

);


// ======================================================
// GET ALL SESSIONS
// ======================================================

const getSessions = async () => {

    return await sessionRepository.getSessions();

};


// ======================================================
// GET SESSION BY ID
// ======================================================

const getSessionById = async (id) => {

    return await sessionRepository.getSessionById(id);

};


// ======================================================
// CREATE SESSION
// ======================================================

const createSession = async (sessionData) => {

    return await sessionRepository.createSession(
        sessionData
    );

};


// ======================================================
// UPDATE SESSION
// ======================================================

const updateSession = async (id, sessionData) => {

    return await sessionRepository.updateSession(
        id,
        sessionData
    );

};


// ======================================================
// DELETE SESSION
// ======================================================

const deleteSession = async (id, fkUserId) => {

    return await sessionRepository.deleteSession(
        id,
        fkUserId
    );

};




// ======================================================
// GET SESSION DROPDOWN
// ======================================================

const getSessionDropdown = async () => {

    return await sessionRepository.getSessionDropdown();

};


// ======================================================
// EXPORT ALL FUNCTIONS
// ======================================================

module.exports = {

    getSessions,

    getSessionById,

    createSession,

    updateSession,

    deleteSession,

    getSessionDropdown

};
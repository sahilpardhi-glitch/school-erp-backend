const enquiryRepository = require("../repositories/enquiryRepository");


// ======================================================
// GET CLASSES
// ======================================================

const getClasses = async () => {
    return await enquiryRepository.getClassesDropdown();
};


// ======================================================
// ADD ENQUIRY
// ======================================================

const addEnquiry = async (enquiryData) => {
    return await enquiryRepository.createEnquiryTransaction(enquiryData);
};


// ======================================================
// GET ENQUIRY BY NUMBER
// ======================================================

const getEnquiryByNumber = async (enqNo) => {
    return await enquiryRepository.getEnquiryByNumber(enqNo);
};


// ======================================================
// GET ENQUIRY LIST
// ======================================================

const getEnquiryList = async (fromDate, toDate, registered) => {
    return await enquiryRepository.getEnquiryList(
        fromDate,
        toDate,
        registered
    );
};


// ======================================================
// GET ENQUIRY BY ID
// ======================================================

const getEnquiryById = async (enqId) => {
    return await enquiryRepository.getEnquiryById(enqId);
};


// ======================================================
// UPDATE ENQUIRY REMARK
// ======================================================

const updateEnquiryRemark = async (enqId, remark, fkUserId) => {
    return await enquiryRepository.updateEnquiryRemark(
        enqId,
        remark,
        fkUserId
    );
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {
    getClasses,
    addEnquiry,
    getEnquiryByNumber,
    getEnquiryList,
    getEnquiryById,
    updateEnquiryRemark
};
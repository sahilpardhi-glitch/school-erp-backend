
const feesRepository = require('../../repositories/fees/feesRepository');

//============================================================
//Term Fees Collection
//===========================================================
// ======================================================
// GET STUDENT DROPDOWN BY SESSION + CLASS
// ======================================================

const getStudentDropdownByClass = async (sessionId, classId) => {
    return await feesRepository.getStudentDropdownByClass(sessionId, classId);
};

const getStudentFeesDetails = async (sessionId, classId, studentId) => {
    return await feesRepository.getStudentFeesDetails(sessionId, classId, studentId);
};

const saveFeesPayment = async (termFeesList, dailyCreditRecord) => {
    return await feesRepository.saveFeesPayment(termFeesList, dailyCreditRecord);
};


// ======================================================
// GET FEES CATEGORY LIST
// ======================================================

const getFeesCategoryList = async () => {
    return await feesRepository.getFeesCategoryList();
};


// ======================================================
// SAVE / UPDATE FEES CATEGORY
// ======================================================

const saveFeesCategory = async (feesCatId, feesCatName, fkUserId) => {
    return await feesRepository.saveFeesCategory(feesCatId, feesCatName, fkUserId);
};


// ======================================================
// DELETE FEES CATEGORY
// ======================================================

const deleteFeesCategory = async (feesCatId, fkUserId) => {
    return await feesRepository.deleteFeesCategory(feesCatId, fkUserId);
};


// ======================================================
// FEE SUB CATEGORY
// ======================================================

const getFeeSubCategories = async () => {
    return await feesRepository.getFeeSubCategories();
};
const createFeeSubCategory = async (data) => {
    return await feesRepository.createFeeSubCategory(data);
};
const updateFeeSubCategory = async (id, data) => {
    return await feesRepository.updateFeeSubCategory(id, data);
};
const deleteFeeSubCategory = async (id) => {
    return await feesRepository.deleteFeeSubCategory(id);
};

// ======================================================
// Fee Allocation
// ======================================================

const getAllocatedFees = async () => {
    return await feesRepository.getAllocatedFees();
};


const getFeeTerms = async (subCategoryId) => {
    return await feesRepository.getFeeTerms(subCategoryId);
};

const saveFeeAllocation = async (feeSubCategoryId, academicYear, feesFor, courseIds, fkUserId, fkRoleId) => {
    return await feesRepository.saveFeeAllocation(
        feeSubCategoryId, academicYear, feesFor, courseIds, fkUserId, fkRoleId
    );
};

// ======================================================
// GET Additional FEES CATEGORY LIST
// ======================================================

const getAddFeesCategoryList = async () => {
    return await feesRepository.getAddFeesCategoryList();
};
const saveAddFeesCategory = async (feesCatId, feesCatName, fkUserId) => {
    return await feesRepository.saveAddFeesCategory(feesCatId, feesCatName, fkUserId);
};

const deleteAddFeesCategory = async (feesCatId, fkUserId) => {
    return await feesRepository.deleteAddFeesCategory(feesCatId, fkUserId);
};

// ======================================================
// ADDITIONAL FEES MASTER
// ======================================================

const saveAdditionalFeesMaster = async (payload) => {
    return await feesRepository.saveAdditionalFeesMaster(payload);
};

//====================================================================
//ADDITIONAL FEES PAYMENT
//===================================================================

const getAddFeesStudentList = async (sessionId, classId, categoryId) => {
    return await feesRepository.getAddFeesStudentList(sessionId, classId, categoryId);
};

const saveAddFeesPayment = async (payload) => {
    return await feesRepository.saveAddFeesPayment(payload);
};

// ======================================================
// CHQ BOUNCE CHARGE SERVICE
// ======================================================
const getAllCharges = async () => {
    return await feesRepository.getAllCharges();
};

const getChargeById = async (id) => {
    const charge = await feesRepository.getChargeById(id);
    if (!charge) throw new Error("Charge not found");
    return charge;
};

const createCharge = async (chargeData) => {
    if (!chargeData.chargeAmount) {
        throw new Error("Charge Amount is required");
    }
    return await feesRepository.createCharge(chargeData);
};

const updateCharge = async (id, chargeData) => {
    const updatedCharge = await feesRepository.updateCharge(id, chargeData);
    if (!updatedCharge) throw new Error("Charge not found or already deleted");
    return updatedCharge;
};

const deleteCharge = async (id, fkUserId) => {
    if (!fkUserId) throw new Error("User ID is required for deletion");
    const deletedCharge = await feesRepository.deleteCharge(id, fkUserId);
    if (!deletedCharge) throw new Error("Charge not found or already deleted");
    return deletedCharge;
};



// ======================================================
// EXPORT
// ======================================================

module.exports = {
    getStudentDropdownByClass,
    getStudentFeesDetails,
    saveFeesPayment,
    getFeesCategoryList,
    saveFeesCategory,
    deleteFeesCategory,
    getFeeSubCategories,
    createFeeSubCategory,
    updateFeeSubCategory,
    deleteFeeSubCategory,
    getAllocatedFees,
    getFeeTerms,
    saveFeeAllocation,
    getAddFeesCategoryList,
    saveAddFeesCategory,
    deleteAddFeesCategory,
    saveAdditionalFeesMaster,
    getAddFeesStudentList,
    saveAddFeesPayment,
    getAllCharges,
    getChargeById,
    createCharge,
    updateCharge,
    deleteCharge
};

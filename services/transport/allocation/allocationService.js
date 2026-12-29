const allocationRepository = require(
    '../../../repositories/transport/allocation/allocationRepository'
);


// ======================================================
// GET DESTINATIONS BY ROUTE
// ======================================================

const getDestinationsByRoute = async (routeId) => {

    if (
        routeId === undefined ||
        routeId === null ||
        routeId === ""
    ) {
        throw new Error("Route ID is required.");
    }

    return await allocationRepository.getDestinationsByRoute(
        routeId
    );
};


// ======================================================
// GET USERS FOR SEAT ALLOCATION
// ======================================================

const getSeatAllocationUsers = async (payload) => {

    const {
        sessionId,
        userType,
        classId,
        routeId
    } = payload;


    if (!sessionId || !userType || !classId) {

        throw new Error(
            "Session, User Type, and Class are required."
        );

    }


    // ==========================================
    // STUDENT
    // userType = 2
    // ==========================================

    if (parseInt(userType) === 2) {

        return await allocationRepository
            .getStudentSeatAllocationList(
                classId,
                sessionId
            );

    }


    // ==========================================
    // EMPLOYEE
    // userType = 1
    // ==========================================

    if (parseInt(userType) === 1) {

        // Employee logic can be added later

        return [];

    }


    throw new Error("Invalid User Type.");

};


// ======================================================
// SAVE SEAT ALLOCATION
// ======================================================

const saveSeatAllocation = async (payload) => {

    const {
        allocations,
        createdBy
    } = payload;


    if (
        !Array.isArray(allocations) ||
        allocations.length === 0
    ) {

        throw new Error(
            "No allocations provided to save."
        );

    }


    if (!createdBy) {

        throw new Error(
            "User ID (createdBy) is required."
        );

    }


    return await allocationRepository.saveAllocations(
        allocations,
        createdBy
    );

};


const getStudentDropdownByRoute = async (routeId, sessionId) => {
    if (!routeId || !sessionId) {
        throw new Error("Route ID and Session ID are required.");
    }
    return await allocationRepository.getStudentDropdownByRoute(routeId, sessionId);
};



const getTransFeesAllocationDetails = async (sessionId, routeId, studentId) => {
    if (!sessionId || !routeId || !studentId) {
        throw new Error("Session ID, Route ID, and Student ID are required.");
    }

    let allocatedData = await allocationRepository.getTransFeesAllocationDetails(sessionId, routeId, studentId);

    if (allocatedData.length > 0) {
        return { isUpdate: true, data: allocatedData };
    } else {
        let months = await allocationRepository.getAllActiveMonths();
        let defaultData = months.map(m => ({
            monthId: m.monthId,
            monthName: m.monthName,
            feesAmt: ""
        }));
        return { isUpdate: false, data: defaultData };
    }
};

const saveOrUpdateTransFees = async (payload) => {
    const { sessionId, routeId, studentId, feesDetails } = payload;

    if (!sessionId || !routeId || !studentId || !feesDetails) {
        throw new Error("Missing required fields for saving fees.");
    }

    return await allocationRepository.saveOrUpdateTransFees(sessionId, routeId, studentId, feesDetails);
};

//======================Trans Fee Collection ================


const getTransFeesCollectionDetails = async (sessionId, classId, studentId) => {

    // Validation check
    if (!sessionId || !classId || !studentId) {
        throw new Error("Session ID, Class ID, and Student ID are required to fetch collection details.");
    }
    return await allocationRepository.getTransFeesCollectionDetails(sessionId, classId, studentId);
};

// ======================================================
// SAVE TRANSPORT FEES PAYMENT (SERVICE)
// ======================================================
const saveTransFeesPayment = async (payload) => {
    const {
        sessionId, classId, routeId, studentId,
        feesAllocationId, monthId, paidAmt,
        balanceAmt, paymentMode, userId
    } = payload;

    // Required fields validation
    if (!sessionId || !classId || !studentId || !feesAllocationId || !monthId || paidAmt === undefined) {
        throw new Error("Missing required fields for saving fees payment.");
    }

    return await allocationRepository.saveTransFeesPayment(payload);
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getDestinationsByRoute,

    getSeatAllocationUsers,

    saveSeatAllocation,

    getStudentDropdownByRoute,

    getTransFeesAllocationDetails,

    saveOrUpdateTransFees,

    getTransFeesCollectionDetails,

    saveTransFeesPayment

};
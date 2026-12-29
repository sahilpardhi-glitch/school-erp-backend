const stateRepository = require(
    "../../../repositories/settings/locationmaster/stateRepository"
);

// ======================================================
// 1. GET ALL STATES
// ======================================================

const getStates = async () => {

    return await stateRepository.getStates();

};


// ======================================================
// 2. GET STATE BY ID
// ======================================================

const getStateById = async (
    stateId
) => {

    return await stateRepository.getStateById(
        stateId
    );

};


// ======================================================
// 3. CREATE STATE
// ======================================================

const createState = async (
    stateData
) => {

    if (
        !stateData.stateName ||
        !stateData.stateName.trim()
    ) {

        throw new Error(
            "State Name is required."
        );

    }


    if (!stateData.countryId) {

        throw new Error(
            "Country is required."
        );

    }


    const exists =
        await stateRepository.checkDuplicateState(
            stateData.stateName,
            stateData.countryId
        );


    if (exists) {

        throw new Error(
            "This record is already exists."
        );

    }


    return await stateRepository.createState(
        stateData
    );

};


// ======================================================
// 4. UPDATE STATE
// ======================================================

const updateState = async (
    stateId,
    stateData
) => {

    if (!stateId) {

        throw new Error(
            "State ID is required."
        );

    }


    if (
        !stateData.stateName ||
        !stateData.stateName.trim()
    ) {

        throw new Error(
            "State Name is required."
        );

    }


    if (!stateData.countryId) {

        throw new Error(
            "Country is required."
        );

    }


    const exists =
        await stateRepository.checkDuplicateState(
            stateData.stateName,
            stateData.countryId,
            stateId
        );


    if (exists) {

        throw new Error(
            "This record is already exists."
        );

    }


    const result =
        await stateRepository.updateState(
            stateId,
            stateData
        );


    if (!result) {

        throw new Error(
            "State not found."
        );

    }


    return result;

};


// ======================================================
// 5. DELETE STATE
// ======================================================

const deleteState = async (
    stateId,
    fkUserId
) => {

    const result =
        await stateRepository.deleteState(
            stateId,
            fkUserId
        );


    if (!result) {

        throw new Error(
            "State not found."
        );

    }


    return result;

};


// ======================================================
// 6. STATES BY COUNTRY
// ======================================================

const getStatesByCountry = async (
    countryId
) => {

    if (!countryId) {

        throw new Error(
            "Country ID is required."
        );

    }


    return await stateRepository
        .getStatesByCountry(
            countryId
        );

};


// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getStates,
    getStateById,
    createState,
    updateState,
    deleteState,
    getStatesByCountry

};
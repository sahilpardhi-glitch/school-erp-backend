const cityRepository = require(
    "../../../repositories/settings/locationmaster/cityRepository"
);

// ======================================================
// 1. GET ALL CITIES
// ======================================================
const getCities = async () => {
    return await cityRepository.getCities();
};

// ======================================================
// 2. GET CITY BY ID
// ======================================================
const getCityById = async (cityId) => {
    if (!cityId) {
        throw new Error("City ID is required.");
    }
    return await cityRepository.getCityById(cityId);
};

// ======================================================
// 3. CREATE CITY
// ======================================================
const createCity = async (cityData) => {
    if (!cityData.cityName || !cityData.cityName.trim()) {
        throw new Error("City Name is required.");
    }

    if (!cityData.stateId) {
        throw new Error("State is required.");
    }

    const exists = await cityRepository.checkDuplicateCity(
        cityData.cityName,
        cityData.stateId
    );

    if (exists) {
        throw new Error("This record is already exists.");
    }

    return await cityRepository.createCity(cityData);
};

// ======================================================
// 4. UPDATE CITY
// ======================================================
const updateCity = async (cityId, cityData) => {
    if (!cityId) {
        throw new Error("City ID is required.");
    }

    if (!cityData.cityName || !cityData.cityName.trim()) {
        throw new Error("City Name is required.");
    }

    if (!cityData.stateId) {
        throw new Error("State is required.");
    }

    const exists = await cityRepository.checkDuplicateCity(
        cityData.cityName,
        cityData.stateId,
        cityId
    );

    if (exists) {
        throw new Error("This record is already exists.");
    }

    const result = await cityRepository.updateCity(
        cityId,
        cityData
    );

    if (!result) {
        throw new Error("City not found.");
    }

    return result;
};

// ======================================================
// 5. DELETE CITY
// ======================================================
const deleteCity = async (cityId, fkUserId) => {
    if (!cityId) {
        throw new Error("City ID is required.");
    }

    const result = await cityRepository.deleteCity(
        cityId,
        fkUserId
    );

    if (!result) {
        throw new Error("City not found.");
    }

    return result;
};

// ======================================================
// 6. GET CITIES BY STATE (Cascading Dropdown)
// ======================================================
const getCitiesByState = async (stateId) => {
    if (!stateId) {
        throw new Error("State ID is required.");
    }

    return await cityRepository.getCitiesByState(stateId);
};

// ======================================================
// EXPORT
// ======================================================
module.exports = {
    getCities,
    getCityById,
    createCity,
    updateCity,
    deleteCity,
    getCitiesByState
};
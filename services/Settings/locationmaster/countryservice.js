const countryRepository = require(
    "../../../repositories/settings/locationmaster/countryRepository"
);


// ======================================================
// GET ALL COUNTRIES
// ======================================================

const getCountries = async () => {

    return await countryRepository.getCountries();

};


// ======================================================
// GET COUNTRY BY ID
// ======================================================

const getCountryById = async (id) => {

    return await countryRepository.getCountryById(id);

};


// ======================================================
// CREATE COUNTRY
// ======================================================

const createCountry = async (countryData) => {

    return await countryRepository.createCountry(
        countryData
    );

};


// ======================================================
// UPDATE COUNTRY
// ======================================================

const updateCountry = async (
    id,
    countryData
) => {

    return await countryRepository.updateCountry(
        id,
        countryData
    );

};


// ======================================================
// DELETE COUNTRY
// ======================================================

const deleteCountry = async (
    id,
    fkUserId
) => {

    return await countryRepository.deleteCountry(
        id,
        fkUserId
    );

};


// ======================================================
// COUNTRY DROPDOWN
// ======================================================

const getCountryDropdown = async () => {

    return await countryRepository.getCountryDropdown();

};


// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getCountries,

    getCountryById,

    createCountry,

    updateCountry,

    deleteCountry,

    getCountryDropdown

};
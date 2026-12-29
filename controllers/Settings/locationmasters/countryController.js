const countryService = require(
    "../../../services/Settings/locationmaster/countryservice"
);


// ======================================================
// GET ALL COUNTRIES
// ======================================================

const getCountries = async (req, res) => {

    try {

        const data =
            await countryService.getCountries();


        res.json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Get Countries Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// ======================================================
// GET COUNTRY BY ID
// ======================================================

const getCountryById = async (req, res) => {

    try {

        const { id } = req.params;


        const data =
            await countryService.getCountryById(id);


        res.json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Get Country By ID Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// ======================================================
// CREATE COUNTRY
// ======================================================

const createCountry = async (req, res) => {

    try {

        const data =
            await countryService.createCountry(
                req.body
            );


        res.status(201).json({

            success: true,

            message:
                "Country inserted successfully!",

            data: data

        });

    } catch (error) {

        console.error(
            "Create Country Error:",
            error
        );


        res.status(400).json({

            success: false,

            message: error.message

        });

    }

};


// ======================================================
// UPDATE COUNTRY
// ======================================================

const updateCountry = async (req, res) => {

    try {

        const { id } = req.params;


        const data =
            await countryService.updateCountry(
                id,
                req.body
            );


        res.json({

            success: true,

            message:
                "Country updated successfully!",

            data: data

        });

    } catch (error) {

        console.error(
            "Update Country Error:",
            error
        );


        res.status(400).json({

            success: false,

            message: error.message

        });

    }

};


// ======================================================
// DELETE COUNTRY
// ======================================================

// const deleteCountry = async (req, res) => {

//     try {

//         const { id } = req.params;


//         // --------------------------------------------------
//         // User ID
//         // --------------------------------------------------
//         // Agar login session/authentication se userId
//         // available hai to use karega.
//         // Nahi to default 1 use hoga.
//         // --------------------------------------------------

//         const fkUserId =
//             req.body?.fkUserId ||
//             req.user?.id ||
//             1;


//         const data =
//             await countryService.deleteCountry(
//                 id,
//                 fkUserId
//             );


//         res.json({

//             success: true,

//             message:
//                 "Country deleted successfully!",

//             data: data

//         });

//     } catch (error) {

//         console.error(
//             "Delete Country Error:",
//             error
//         );


//         res.status(400).json({

//             success: false,

//             message: error.message

//         });

//     }

// };
const deleteCountry = async (req, res) => {
    try {
        const { id } = req.params;

        // STRICTLY EXTRACT fkUserId FROM THE REQUEST BODY
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required to delete."
            });
        }

        // Pass BOTH id and fkUserId to the service
        const data = await countryService.deleteCountry(id, fkUserId);

        res.json({
            success: true,
            message: "Class deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Class Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// COUNTRY DROPDOWN
// ======================================================

const getCountryDropdown = async (req, res) => {

    try {

        const data =
            await countryService.getCountryDropdown();


        res.json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Country Dropdown Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });

    }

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
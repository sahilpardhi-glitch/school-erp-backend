const stateService = require(
    "../../../services/Settings/locationmaster/stateService"
);


// ======================================================
// 1. GET ALL STATES
// ======================================================

const getStates = async (
    req,
    res
) => {

    try {

        const data =
            await stateService.getStates();


        res.status(200).json({

            success: true,

            data: data

        });

    }
    catch (error) {

        console.error(
            "Get States Error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                error.message ||
                "Unable to load states."

        });

    }

};


// ======================================================
// 2. GET STATE BY ID
// ======================================================

const getStateById = async (
    req,
    res
) => {

    try {

        const {
            id
        } = req.params;


        const data =
            await stateService.getStateById(
                id
            );


        res.status(200).json({

            success: true,

            data: data

        });

    }
    catch (error) {

        console.error(
            "Get State By ID Error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                error.message ||
                "Unable to load state."

        });

    }

};


// ======================================================
// 3. CREATE STATE
// ======================================================

const createState = async (
    req,
    res
) => {

    try {

        const {

            stateName,

            countryId,

            fkUserId

        } = req.body;


        const data =
            await stateService.createState({

                stateName,

                countryId,

                fkUserId:
                    fkUserId || 1

            });


        res.status(201).json({

            success: true,

            message:
                "State added successfully.",

            data: data

        });

    }
    catch (error) {

        console.error(
            "Create State Error:",
            error
        );


        res.status(400).json({

            success: false,

            message:
                error.message ||
                "Unable to save state."

        });

    }

};


// ======================================================
// 4. UPDATE STATE
// ======================================================

const updateState = async (
    req,
    res
) => {

    try {

        const {
            id
        } = req.params;


        const {

            stateName,

            countryId,

            fkUserId

        } = req.body;


        const data =
            await stateService.updateState(

                id,

                {

                    stateName,

                    countryId,

                    fkUserId:
                        fkUserId || 1

                }

            );


        res.status(200).json({

            success: true,

            message:
                "State updated successfully.",

            data: data

        });

    }
    catch (error) {

        console.error(
            "Update State Error:",
            error
        );


        res.status(400).json({

            success: false,

            message:
                error.message ||
                "Unable to update state."

        });

    }

};


// ======================================================
// 5. DELETE STATE
// ======================================================

// const deleteState = async (
//     req,
//     res
// ) => {

//     try {

//         const {
//             id
//         } = req.params;


//         const fkUserId =
//             req.body?.fkUserId || 1;


//         const data =
//             await stateService.deleteState(
//                 id,
//                 fkUserId
//             );


//         res.status(200).json({

//             success: true,

//             message:
//                 "State deleted successfully.",

//             data: data

//         });

//     }
//     catch (error) {

//         console.error(
//             "Delete State Error:",
//             error
//         );


//         res.status(400).json({

//             success: false,

//             message:
//                 error.message ||
//                 "Unable to delete state."

//         });

//     }

// };
    const deleteState = async (req, res) => {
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
            const data = await stateService.deleteState(id, fkUserId);
    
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
// 6. STATES BY COUNTRY
// ======================================================

const getStatesByCountry = async (
    req,
    res
) => {

    try {

        const {
            countryId
        } = req.params;


        const data =
            await stateService
                .getStatesByCountry(
                    countryId
                );


        res.status(200).json({

            success: true,

            data: data

        });

    }
    catch (error) {

        console.error(
            "Get States By Country Error:",
            error
        );


        res.status(400).json({

            success: false,

            message:
                error.message ||
                "Unable to load states."

        });

    }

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
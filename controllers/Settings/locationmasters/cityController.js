const cityService = require("../../../services/Settings/locationmaster/cityService");

// ======================================================
// 1. GET ALL CITIES
// ======================================================
const getCities = async (req, res) => {
    try {
        const data = await cityService.getCities();
        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Cities Error:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Unable to load cities."
        });
    }
};

// ======================================================
// 2. GET CITY BY ID
// ======================================================
const getCityById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await cityService.getCityById(id);
        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get City By ID Error:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Unable to load city."
        });
    }
};

// ======================================================
// 3. CREATE CITY
// ======================================================
const createCity = async (req, res) => {
    try {
        const { cityName, stateId, fkUserId } = req.body;
        const data = await cityService.createCity({
            cityName,
            stateId,
            fkUserId: fkUserId 
        });

        res.status(201).json({
            success: true,
            message: "City added successfully.",
            data: data
        });
    } catch (error) {
        console.error("Create City Error:", error);
        res.status(400).json({
            success: false,
            message: error.message || "Unable to save city."
        });
    }
};

// ======================================================
// 4. UPDATE CITY
// ======================================================
const updateCity = async (req, res) => {
    try {
        const { id } = req.params;
        const { cityName, stateId, fkUserId } = req.body;

        const data = await cityService.updateCity(id, {
            cityName,
            stateId,
            fkUserId: fkUserId 
        });

        res.status(200).json({
            success: true,
            message: "City updated successfully.",
            data: data
        });
    } catch (error) {
        console.error("Update City Error:", error);
        res.status(400).json({
            success: false,
            message: error.message || "Unable to update city."
        });
    }
};

// ======================================================
// 5. DELETE CITY
// ======================================================
// const deleteCity = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const fkUserId = req.body?.fkUserId || 1;

//         const data = await cityService.deleteCity(id, fkUserId);

//         res.status(200).json({
//             success: true,
//             message: "City deleted successfully.",
//             data: data
//         });
//     } catch (error) {
//         console.error("Delete City Error:", error);
//         res.status(400).json({
//             success: false,
//             message: error.message || "Unable to delete city."
//         });
//     }
// };
    const deleteCity = async (req, res) => {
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
            const data = await cityService.deleteCity(id, fkUserId);
    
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
// 6. GET CITIES BY STATE (Dropdown Cascading)
// ======================================================
const getCitiesByState = async (req, res) => {
    try {
        const { stateId } = req.params;
        const data = await cityService.getCitiesByState(stateId);

        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        console.error("Get Cities By State Error:", error);
        res.status(400).json({
            success: false,
            message: error.message || "Unable to load cities."
        });
    }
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
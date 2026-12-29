const houseService = require("../../../services/Settings/academicMasters/houseService");

const getHouses = async (req, res) => {
    try {
        const data = await houseService.getHouses();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Houses Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getHouseById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await houseService.getHouseById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get House By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createHouse = async (req, res) => {
    try {
        const data = await houseService.createHouse(req.body);
        res.status(201).json({ success: true, message: "House inserted successfully!", data: data });
    } catch (error) {
        console.error("Create House Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateHouse = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await houseService.updateHouse(id, req.body);
        res.json({ success: true, message: "House updated successfully!", data: data });
    } catch (error) {
        console.error("Update House Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteHouse = async (req, res) => {
    //     try {
    //         const { id } = req.params;
    //         const fkUserId = (req.body && req.body.fkUserId) ? req.body.fkUserId : 1;
    //         const data = await houseService.deleteHouse(id, fkUserId);
    //         res.json({ success: true, message: "House deleted successfully!", data: data });
    //     } catch (error) {
    //         console.error("Delete House Error:", error);
    //         res.status(400).json({ success: false, message: error.message });
    //     }
    // };
    try {
        const { id } = req.params;

        const fkUserId = req.body.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is missing. Cannot track who is deleting."
            });
        }

        const data = await houseService.deleteHouse(id, fkUserId);

        res.json({
            success: true,
            message: "House deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete House Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
const getHouseDropdown = async (req, res) => {
    try {
        const data = await houseService.getHouseDropdown();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("House Dropdown Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getHouses,
    getHouseById,
    createHouse,
    updateHouse,
    deleteHouse,
    getHouseDropdown
};
const religionService = require("../../../services/Settings/personalmasters/religionService");

const getReligions = async (req, res) => {
    try {
        const data = await religionService.getReligions();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Religions Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getReligionById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await religionService.getReligionById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Religion By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createReligion = async (req, res) => {
    try {
        const data = await religionService.createReligion(req.body);
        res.status(201).json({ success: true, message: "Religion inserted successfully!", data: data });
    } catch (error) {
        console.error("Create Religion Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateReligion = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await religionService.updateReligion(id, req.body);
        res.json({ success: true, message: "Religion updated successfully!", data: data });
    } catch (error) {
        console.error("Update Religion Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

// const deleteReligion = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const fkUserId = (req.body && req.body.fkUserId) ? req.body.fkUserId : 1;
//         const data = await religionService.deleteReligion(id, fkUserId);
//         res.json({ success: true, message: "Religion deleted successfully!", data: data });
//     } catch (error) {
//         console.error("Delete Religion Error:", error);
//         res.status(400).json({ success: false, message: error.message });
//     }
// };
const deleteReligion = async (req, res) => {
    try {
        const { id } = req.params;

        // Extract fkUserId strictly (Removed || 1)
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required to delete."
            });
        }

        const data = await religionService.deleteReligion(id, fkUserId);

        res.json({
            success: true,
            message: "Course deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Course Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
const getReligionDropdown = async (req, res) => {
    try {
        const data = await religionService.getReligionDropdown();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Religion Dropdown Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getReligions,
    getReligionById,
    createReligion,
    updateReligion,
    deleteReligion,
    getReligionDropdown
};
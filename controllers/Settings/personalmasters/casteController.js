const casteService = require("../../../services/Settings/personalmasters/casteService");

const getCastes = async (req, res) => {
    try {
        const data = await casteService.getCastes();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Castes Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getCasteById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await casteService.getCasteById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Caste By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createCaste = async (req, res) => {
    try {
        const data = await casteService.createCaste(req.body);
        res.status(201).json({ success: true, message: "Caste inserted successfully!", data: data });
    } catch (error) {
        console.error("Create Caste Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateCaste = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await casteService.updateCaste(id, req.body);
        res.json({ success: true, message: "Caste updated successfully!", data: data });
    } catch (error) {
        console.error("Update Caste Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

// const deleteCaste = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const fkUserId = (req.body && req.body.fkUserId) ? req.body.fkUserId : 1;
//         const data = await casteService.deleteCaste(id, fkUserId);
//         res.json({ success: true, message: "Caste deleted successfully!", data: data });
//     } catch (error) {
//         console.error("Delete Caste Error:", error);
//         res.status(400).json({ success: false, message: error.message });
//     }
// };
    const deleteCaste = async (req, res) => {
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
    
            const data = await casteService.deleteCaste(id, fkUserId);
    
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
const getCasteDropdown = async (req, res) => {
    try {
        const data = await casteService.getCasteDropdown();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Caste Dropdown Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getCastes,
    getCasteById,
    createCaste,
    updateCaste,
    deleteCaste,
    getCasteDropdown
};
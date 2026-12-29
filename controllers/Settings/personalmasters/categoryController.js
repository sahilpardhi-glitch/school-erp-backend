const categoryService = require("../../../services/Settings/personalmasters/categoryService");

const getCategories = async (req, res) => {
    try {
        const data = await categoryService.getCategories();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Categories Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await categoryService.getCategoryById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Category By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createCategory = async (req, res) => {
    try {
        const data = await categoryService.createCategory(req.body);
        res.status(201).json({ success: true, message: "Category inserted successfully!", data: data });
    } catch (error) {
        console.error("Create Category Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await categoryService.updateCategory(id, req.body);
        res.json({ success: true, message: "Category updated successfully!", data: data });
    } catch (error) {
        console.error("Update Category Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

// const deleteCategory = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const fkUserId = (req.body && req.body.fkUserId) ? req.body.fkUserId : 1;
//         const data = await categoryService.deleteCategory(id, fkUserId);
//         res.json({ success: true, message: "Category deleted successfully!", data: data });
//     } catch (error) {
//         console.error("Delete Category Error:", error);
//         res.status(400).json({ success: false, message: error.message });
//     }
// };
     const deleteCategory = async (req, res) => {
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
    
            const data = await categoryService.deleteCategory(id, fkUserId);
    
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
const getCategoryDropdown = async (req, res) => {
    try {
        const data = await categoryService.getCategoryDropdown();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Category Dropdown Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryDropdown
};
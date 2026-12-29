const categoryRepository = require("../../../repositories/settings/personalmasters/categoryRepository");

const getCategories = async () => await categoryRepository.getCategories();

const getCategoryById = async (id) => {
    const data = await categoryRepository.getCategoryById(id);
    if (!data) throw new Error("Category not found");
    return data;
};

const createCategory = async (categoryData) => await categoryRepository.createCategory(categoryData);

const updateCategory = async (id, categoryData) => {
    const data = await categoryRepository.updateCategory(id, categoryData);
    if (!data) throw new Error("Category not found to update");
    return data;
};

const deleteCategory = async (id, fkUserId) => {
    const data = await categoryRepository.deleteCategory(id, fkUserId);
    if (!data) throw new Error("Category not found to delete");
    return data;
};

const getCategoryDropdown = async () => await categoryRepository.getCategoryDropdown();

module.exports = {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryDropdown
};
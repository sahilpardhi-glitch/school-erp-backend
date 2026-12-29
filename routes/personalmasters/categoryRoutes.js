const express = require("express");
const router = express.Router();

const categoryController = require("../../controllers/Settings/personalmasters/categoryController.js");

// Define all the routes and map them to the controller functions
router.get("/", categoryController.getCategories);
router.get("/dropdown", categoryController.getCategoryDropdown); // Note: put specific routes like /dropdown before /:id
router.get("/:id", categoryController.getCategoryById);
router.post("/", categoryController.createCategory);
router.put("/:id", categoryController.updateCategory);
router.delete("/:id", categoryController.deleteCategory);

module.exports = router;
const express = require("express");
const router = express.Router();

const feesController = require('../../controllers/fees/feesController');


//============================================================
//Term Fees Collection
//===========================================================
// ======================================================
// GET STUDENT DROPDOWN BY SESSION + CLASS
// GET /api/fees/students?sessionId=...&classId=...
// ======================================================

router.get('/students', feesController.getStudentDropdownByClass);


router.get("/details", feesController.getStudentFeesDetails);

router.post("/pay", feesController.saveFeesPayment);

// ======================================================
// FEES CATEGORY
// ======================================================

// GET FEES CATEGORY LIST
// GET /api/fees/list
router.get('/list', feesController.getFeesCategoryList);

// SAVE / UPDATE FEES CATEGORY
// POST /api/fees/save
router.post('/save', feesController.saveFeesCategory);

// DELETE FEES CATEGORY
// DELETE /api/fees/:id
// ⚠️ Wildcard route — keep this LAST in the file
router.delete('/:id', feesController.deleteFeesCategory);

// ======================================================
// FEE SUBCATEGORY
// ======================================================
router.get('/subcategory/list', feesController.getFeeSubCategories);
router.post('/subcategory/save', feesController.createFeeSubCategory);
router.put('/subcategory/:id', feesController.updateFeeSubCategory);
router.delete('/subcategory/:id', feesController.deleteFeeSubCategory);

// ======================================================
// FEES ALLOCATION
// ======================================================
router.get('/allocated', feesController.getAllocatedFees);
router.get('/terms/:subCategoryId', feesController.getFeeTerms);
router.post('/save-allocation', feesController.saveFeeAllocation);

// ======================================================
// Additional FEES CATEGORY
// ======================================================

router.get('/additional-category/list', feesController.getAddFeesCategoryList);
router.post('/additional-category/save', feesController.saveAddFeesCategory);
router.delete('/additional-category/delete/:id', feesController.deleteAddFeesCategory);

// ======================================================
// ADDITIONAL FEES MASTER
// ======================================================
router.post('/additional-master/save', feesController.saveAdditionalFeesMaster);


//=============================================================
//ADDITIONAL FEES PAYMENT
//==================================================================

// Student List for Additional Fees Payment
router.get('/additional-payment/student-list', feesController.getAddFeesStudentList);
// Save Additional Fees Payment
router.post('/additional-payment/save', feesController.saveAddFeesPayment);

// ======================================================
// CHQ BOUNCE CHARGE ROUTES
// ======================================================
router.get('/chqbouncecharge', feesController.getAllCharges);
router.get('/chqbouncecharge/:id', feesController.getChargeById);
router.post('/chqbouncecharge', feesController.createCharge);
router.put('/chqbouncecharge/:id', feesController.updateCharge);
router.delete('/chqbouncecharge/:id', feesController.deleteCharge);






module.exports = router;

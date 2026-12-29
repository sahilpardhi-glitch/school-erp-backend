const express = require("express");

const router = express.Router();

const {
    getClasses,
    createEnquiry,
    searchEnquiryForAdmission,
    getEnquiryList,
    getEnquiryById,
    updateEnquiryRemark
} = require("../controllers/enquiryController");


// ⚠️ ROUTE ORDER MATTERS: fixed-path routes ("/classes", "/save",
// "/search/:enquiryNo", "/list") must all come BEFORE the wildcard
// "/:id" route below — otherwise Express matches those paths as if
// they were an :id value.

// GET CLASSES
router.get(
    "/classes",
    getClasses
);


// SAVE ENQUIRY
router.post(
    "/save",
    createEnquiry
);


// SEARCH ENQUIRY
router.get(
    "/search/:enquiryNo",
    searchEnquiryForAdmission
);


// GET ENQUIRY LIST (filtered) — New
// GET /api/enquiry/list?registered=Registered&fromDate=...&toDate=...
router.get(
    "/list",
    getEnquiryList
);


// UPDATE ENQUIRY REMARK — New
// PUT /api/enquiry/:id/remark
router.put(
    "/:id/remark",
    updateEnquiryRemark
);


// GET ENQUIRY BY ID — New (must stay LAST, it's the wildcard)
// GET /api/enquiry/:id
router.get(
    "/:id",
    getEnquiryById
);


module.exports = router;

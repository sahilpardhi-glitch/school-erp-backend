const express = require("express");

const router = express.Router();


const allocationController = require(
    "../../../controllers/transport/allocation/allocationController"
);


// ======================================================
// DESTINATIONS
// ======================================================

router.get(
    "/destinations/:routeId",
    allocationController.getDestinationsByRoute
);


// ======================================================
// USERS
// ======================================================

router.post(
    "/seat-allocation-users",
    allocationController.getSeatAllocationUsers
);


// ======================================================
// SAVE
// ======================================================

router.post(
    "/save-seat-allocation",
    allocationController.saveSeatAllocation
);

router.get("/students-by-route/:routeId/:sessionId", allocationController.getStudentDropdownByRoute);
router.post('/get-trans-fees', allocationController.getTransFeesAllocationDetails);
router.post('/save-trans-fees', allocationController.saveOrUpdateTransFees);

// ======================================================
// FEE COLLECTION 
// ======================================================

router.post('/get-collection-details', allocationController.getTransFeesCollectionDetails);

router.post('/save-payment', allocationController.saveTransFeesPayment);


module.exports = router;
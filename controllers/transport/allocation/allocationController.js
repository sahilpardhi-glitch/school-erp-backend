const allocationService = require(
    '../../../services/transport/allocation/allocationService'
);


// ======================================================
// GET DESTINATIONS BY ROUTE
// ======================================================

const getDestinationsByRoute = async (req, res) => {

    try {

        const routeId =
            req.params.routeId ||
            req.body.routeId;


        const data =
            await allocationService.getDestinationsByRoute(
                routeId
            );


        res.status(200).json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Get Destinations By Route Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// ======================================================
// GET SEAT ALLOCATION USERS
// ======================================================

const getSeatAllocationUsers = async (req, res) => {

    try {

        console.log(
            "Seat Allocation Request:",
            req.body
        );


        const data =
            await allocationService.getSeatAllocationUsers(
                req.body
            );


        res.status(200).json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Get Seat Allocation Users Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};


// ======================================================
// SAVE SEAT ALLOCATION
// ======================================================

const saveSeatAllocation = async (req, res) => {

    try {

        console.log(
            "Save Seat Allocation:",
            req.body
        );


        const data =
            await allocationService.saveSeatAllocation(
                req.body
            );


        res.status(201).json({

            success: true,

            message: "Seats allocated successfully!",

            data: data

        });

    } catch (error) {

        console.error(
            "Save Seat Allocation Error:",
            error
        );


        res.status(400).json({

            success: false,

            message: error.message

        });

    }

};

const getStudentDropdownByRoute = async (req, res) => {
    try {
        const { routeId, sessionId } = req.params;
        const data = await allocationService.getStudentDropdownByRoute(routeId, sessionId);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Allocated Students Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};


const getTransFeesAllocationDetails = async (req, res) => {
    try {
        const { sessionId, routeId, studentId } = req.body;

        const result = await allocationService.getTransFeesAllocationDetails(sessionId, routeId, studentId);

        res.status(200).json({
            success: true,
            data: result.data,
            isUpdate: result.isUpdate
        });

    } catch (error) {
        console.error("Get Trans Fees Allocation Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const saveOrUpdateTransFees = async (req, res) => {
    try {
        await allocationService.saveOrUpdateTransFees(req.body);
        res.status(200).json({
            success: true,
            message: "Transport Fees Saved Successfully!"
        });
    } catch (error) {
        console.error("Save Trans Fees Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


//=================trans FEE Collection=============
// ======================================================
// GET TRANSPORT FEES COLLECTION DETAILS
// ======================================================
const getTransFeesCollectionDetails = async (req, res) => {
    try {
        const { sessionId, classId, studentId } = req.body;

        const result = await allocationService.getTransFeesCollectionDetails(sessionId, classId, studentId);

        res.status(200).json({
            success: true,
            studentInfo: result.studentInfo,
            feesDetails: result.feesDetails,
            feesSummary: result.feesSummary
        });

    } catch (error) {
        console.error("Get Collection Details Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// SAVE TRANSPORT FEES PAYMENT (CONTROLLER)
// ======================================================
const saveTransFeesPayment = async (req, res) => {
    try {
        await allocationService.saveTransFeesPayment(req.body);

        res.status(200).json({
            success: true,
            message: "Transport Fees Paid Successfully!"
        });
    } catch (error) {
        console.error("Save Trans Fees Payment Error:", error);

        // Agar duplicate payment ka error ho, toh proper message bhejein
        res.status(500).json({
            success: false,
            message: error.message || "Failed to process payment."
        });
    }
};





// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getDestinationsByRoute,

    getSeatAllocationUsers,

    saveSeatAllocation,

    getStudentDropdownByRoute,

    getTransFeesAllocationDetails,

    saveOrUpdateTransFees,

    getTransFeesCollectionDetails,

    saveTransFeesPayment




};
const enquiryService = require("../services/enquiryService");


// ======================================================
// GET CLASSES
// ======================================================

const getClasses = async (req, res) => {

    try {

        const classes =
            await enquiryService.getClasses();

        res.status(200).json({
            success: true,
            data: classes
        });

    } catch (error) {

        console.error(
            "Fetch Classes Error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Error fetching classes",
            error: error.message
        });

    }

};


// ======================================================
// CREATE ENQUIRY
// ======================================================

const createEnquiry = async (req, res) => {

    try {

        const enquiryData = req.body;

        const result =
            await enquiryService.addEnquiry(
                enquiryData
            );

        const enquiryNo = (typeof result === 'object' && result !== null)
            ? (result.v_temp_encno || result.enquiryNo)
            : result;

        res.status(200).json({
            success: true,
            enquiryNo: enquiryNo,
            message: "Enquiry saved successfully!"
        });

    } catch (error) {

        console.error(
            "Enquiry Save Error:",
            error
        );

        if (
            error.message === "DUPLICATE_ENTRY"
        ) {

            return res.status(400).json({
                success: false,
                message:
                    "This child name is already registered with this mobile number!!!"
            });

        }

        if (
            error.message === "NO_ACTIVE_SESSION"
        ) {

            return res.status(400).json({
                success: false,
                message:
                    "No active session found in database."
            });

        }

        res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        });

    }

};


// ======================================================
// SEARCH ENQUIRY FOR STUDENT REGISTRATION
// ======================================================

const searchEnquiryForAdmission = async (req, res) => {

    try {

        const { enquiryNo } = req.params;

        const enquiryData =
            await enquiryService.getEnquiryByNumber(
                enquiryNo
            );

        res.status(200).json({
            success: true,
            data: enquiryData
        });

    } catch (error) {

        console.error(
            "Search Enquiry Error:",
            error
        );

        if (error.message === "ENQUIRY_NOT_FOUND") {

            return res.status(404).json({
                success: false,
                message: "Enquiry Number Not Found"
            });

        }

        res.status(500).json({
            success: false,
            message: "Error searching enquiry",
            error: error.message
        });

    }
};


// ======================================================
// GET ENQUIRY LIST (New — Enquiry List page)
// ======================================================

const getEnquiryList = async (req, res) => {

    try {
        const { registered, fromDate, toDate } = req.query;

        if (!fromDate || !toDate || !registered) {
            return res.status(400).json({
                success: false,
                message: "registered, fromDate and toDate are required."
            });
        }

        const result = await enquiryService.getEnquiryList(
            fromDate,
            toDate,
            registered
        );

        res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {

        console.error("Get Enquiry List Error:", error);

        res.status(500).json({
            success: false,
            message: "Error fetching enquiry list",
            error: error.message
        });

    }
};


// ======================================================
// GET ENQUIRY BY ID (New — View/Update modal)
// ======================================================

const getEnquiryById = async (req, res) => {

    try {
        const { id } = req.params;

        const result = await enquiryService.getEnquiryById(id);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found."
            });
        }

        res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {

        console.error("Get Enquiry By ID Error:", error);

        res.status(500).json({
            success: false,
            message: "Error fetching enquiry details",
            error: error.message
        });

    }
};


// ======================================================
// UPDATE ENQUIRY REMARK (New)
// ======================================================

const updateEnquiryRemark = async (req, res) => {

    try {
        const { id } = req.params;
        const { remark, fkUserId } = req.body;

        if (!remark || !remark.trim()) {
            return res.status(400).json({
                success: false,
                message: "Remark is required."
            });
        }

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        const result = await enquiryService.updateEnquiryRemark(
            id,
            remark.trim(),
            fkUserId
        );

        res.status(200).json({
            success: true,
            message: "Enquiry updated successfully!",
            data: result
        });

    } catch (error) {

        console.error("Update Enquiry Remark Error:", error);

        if (error.message === "Enquiry not found.") {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found."
            });
        }

        res.status(500).json({
            success: false,
            message: "Error updating enquiry",
            error: error.message
        });

    }
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getClasses,
    createEnquiry,
    searchEnquiryForAdmission,
    getEnquiryList,
    getEnquiryById,
    updateEnquiryRemark

};

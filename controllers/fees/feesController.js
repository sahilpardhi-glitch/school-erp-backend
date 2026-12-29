
const feesService = require('../../services/fees/feesService');

//============================================================
//Term Fees Collection
//===========================================================
// ======================================================
// GET STUDENT DROPDOWN BY SESSION + CLASS
// ======================================================

const getStudentDropdownByClass = async (req, res) => {

    try {
        const { sessionId, classId } = req.query;

        if (!sessionId || !classId) {
            return res.status(400).json({
                success: false,
                message: "sessionId and classId are required."
            });
        }

        const result = await feesService.getStudentDropdownByClass(sessionId, classId);

        res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {

        console.error("Get Student Dropdown Error:", error);

        res.status(500).json({
            success: false,
            message: "Error fetching students",
            error: error.message
        });

    }
};

const getStudentFeesDetails = async (req, res) => {
    try {
        const { sessionId, classId, studentId } = req.query;
        console.log("👉 Term Fees Details Hit! Params:", { sessionId, classId, studentId });

        if (!sessionId || !classId || !studentId) {
            return res.status(400).json({ success: false, message: "Missing parameters" });
        }

        // Service ko call karein
        const data = await feesService.getStudentFeesDetails(sessionId, classId, studentId);

        // Frontend yahi format expect kar raha hai
        res.status(200).json({
            success: true,
            feesInfo: data.feesInfo,
            studentDetails: data.studentDetails,
            paymentHistory: data.paymentHistory
        });

    } catch (error) {
        console.error("🔥 Controller Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};
const saveFeesPayment = async (req, res) => {
    try {
        const { termFeesList, dailyCreditRecord } = req.body;

        if (!termFeesList || !dailyCreditRecord) {
            return res.status(400).json({
                success: false,
                message: "Missing payment data."
            });
        }

        // Add IP address reading dynamically
        const ipAddress = req.ip || req.connection.remoteAddress;

        // Attach IP to daily record
        dailyCreditRecord.ipAddress = ipAddress;

        // Attach IP to all term fee records
        termFeesList.forEach(fee => fee.ipAddress = ipAddress);

        const result = await feesService.saveFeesPayment(termFeesList, dailyCreditRecord);

        res.status(200).json({
            success: true,
            message: "Payment successfully saved.",
            data: result
        });

    } catch (error) {
        console.error("Controller Error (saveFeesPayment):", error);
        res.status(500).json({
            success: false,
            message: "Failed to save payment.",
            error: error.message
        });
    }
};

// ======================================================
// GET FEES CATEGORY LIST
// ======================================================

const getFeesCategoryList = async (req, res) => {
    try {
        const result = await feesService.getFeesCategoryList();

        res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error("Get Fees Category List Error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching fees category list",
            error: error.message
        });
    }
};


// ======================================================
// SAVE / UPDATE FEES CATEGORY
// ======================================================

const saveFeesCategory = async (req, res) => {
    try {
        const { feesCatId, feesCatName, fkUserId } = req.body;

        if (!feesCatName || !feesCatName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Fees category name is required."
            });
        }

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        const result = await feesService.saveFeesCategory(feesCatId, feesCatName, fkUserId);

        res.status(200).json({
            success: true,
            message: feesCatId ? "Updated successfully!" : "Added successfully!",
            data: result
        });

    } catch (error) {
        console.error("Save Fees Category Error:", error);

        if (error.message === "Fees category not found.") {
            return res.status(404).json({
                success: false,
                message: "Fees category not found."
            });
        }

        res.status(500).json({
            success: false,
            message: "Error saving fees category",
            error: error.message
        });
    }
};


// ======================================================
// DELETE FEES CATEGORY
// ======================================================

const deleteFeesCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { fkUserId } = req.body;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        const result = await feesService.deleteFeesCategory(id, fkUserId);

        res.status(200).json({
            success: true,
            message: "Record deleted successfully!",
            data: result
        });

    } catch (error) {
        console.error("Delete Fees Category Error:", error);

        if (error.message === "Fees category not found.") {
            return res.status(404).json({
                success: false,
                message: "Fees category not found."
            });
        }

        res.status(500).json({
            success: false,
            message: "Error deleting fees category",
            error: error.message
        });
    }
};


// ======================================================
// FEE SUB CATEGORY
// ======================================================

const getFeeSubCategories = async (req, res) => {
    try {
        const result = await feesService.getFeeSubCategories();
        res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error("Get Fee Sub Categories Error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching fee sub categories",
            error: error.message
        });
    }
};

const createFeeSubCategory = async (req, res) => {
    try {
        const { feeCategory, feeSubCategory, feeAmount, fkUserId } = req.body;

        if (!feeCategory || !feeSubCategory || !feeAmount) {
            return res.status(400).json({
                success: false,
                message: "Fee Category, Fee Sub Category and Fee Amount are required."
            });
        }

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        const result = await feesService.createFeeSubCategory(req.body);

        res.status(201).json({
            success: true,
            message: "Saved successfully!",
            data: result
        });

    } catch (error) {
        console.error("Create Fee Sub Category Error:", error);
        res.status(500).json({
            success: false,
            message: "Error saving fee sub category",
            error: error.message
        });
    }
};

const updateFeeSubCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { fkUserId } = req.body;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        const result = await feesService.updateFeeSubCategory(id, req.body);

        res.status(200).json({
            success: true,
            message: "Updated successfully!",
            data: result
        });

    } catch (error) {
        console.error("Update Fee Sub Category Error:", error);

        if (error.message === "Fee sub category not found.") {
            return res.status(404).json({ success: false, message: error.message });
        }

        res.status(500).json({
            success: false,
            message: "Error updating fee sub category",
            error: error.message
        });
    }
};

const deleteFeeSubCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await feesService.deleteFeeSubCategory(id);

        res.status(200).json({
            success: true,
            message: "Deleted successfully!",
            data: result
        });

    } catch (error) {
        console.error("Delete Fee Sub Category Error:", error);

        if (error.message === "Fee sub category not found.") {
            return res.status(404).json({ success: false, message: error.message });
        }

        res.status(500).json({
            success: false,
            message: "Error deleting fee sub category",
            error: error.message
        });
    }
};

// ======================================================
// Fee Allocation
// ======================================================

const getAllocatedFees = async (req, res) => {
    try {
        const result = await feesService.getAllocatedFees();
        res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error("Get Allocated Fees Error:", error);
        res.status(500).json({ success: false, message: "Error fetching allocated fees", error: error.message });
    }
};

const getFeeTerms = async (req, res) => {
    try {
        const { subCategoryId } = req.params;
        const result = await feesService.getFeeTerms(subCategoryId);
        res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error("Get Fee Terms Error:", error);
        res.status(500).json({ success: false, message: "Error fetching fee terms", error: error.message });
    }
};

const saveFeeAllocation = async (req, res) => {
    try {
        const { feeSubCategoryId, academicYear, feesFor, courseIds, fkUserId, roleId } = req.body;

        if (!feeSubCategoryId || !academicYear || !feesFor) {
            return res.status(400).json({
                success: false,
                message: "Fee SubCategory, Academic Year and Fees For are required."
            });
        }

        if (!Array.isArray(courseIds) || courseIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one class must be selected."
            });
        }

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        const result = await feesService.saveFeeAllocation(
            feeSubCategoryId, academicYear, feesFor, courseIds, fkUserId, roleId
        );

        res.status(201).json({
            success: true,
            message: "Fees Allocated Successfully!",
            data: result
        });

    } catch (error) {
        console.error("Save Fee Allocation Error:", error);

        if (error.message === "DUPLICATE_ALLOCATION") {
            return res.status(400).json({
                success: false,
                message: "Fee structure Already Available"
            });
        }

        res.status(500).json({
            success: false,
            message: "Error saving fee allocation",
            error: error.message
        });
    }
};

// ======================================================
// GET Additional FEES CATEGORY LIST
// ======================================================

const getAddFeesCategoryList = async (req, res) => {
    try {
        const result = await feesService.getAddFeesCategoryList();

        res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error("Get Fees Category List Error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching fees category list",
            error: error.message
        });
    }
};

const saveAddFeesCategory = async (req, res) => {
    try {
        const { feesCatId, feesCatName, fkUserId } = req.body;

        if (!feesCatName || !feesCatName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Fees category name is required."
            });
        }

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        const result = await feesService.saveAddFeesCategory(feesCatId, feesCatName, fkUserId);

        res.status(200).json({
            success: true,
            message: feesCatId ? "Updated successfully!" : "Added successfully!",
            data: result
        });

    } catch (error) {
        console.error("Save Fees Category Error:", error);

        if (error.message === "Fees category not found.") {
            return res.status(404).json({
                success: false,
                message: "Fees category not found."
            });
        }

        res.status(500).json({
            success: false,
            message: "Error saving fees category",
            error: error.message
        });
    }
};

const deleteAddFeesCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { fkUserId } = req.body;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        const result = await feesService.deleteAddFeesCategory(id, fkUserId);

        res.status(200).json({
            success: true,
            message: "Record deleted successfully!",
            data: result
        });

    } catch (error) {
        console.error("Delete Fees Category Error:", error);

        if (error.message === "Fees category not found.") {
            return res.status(404).json({
                success: false,
                message: "Fees category not found."
            });
        }

        res.status(500).json({
            success: false,
            message: "Error deleting fees category",
            error: error.message
        });
    }
};

// ======================================================
// ADDITIONAL FEES MASTER
// ======================================================

const saveAdditionalFeesMaster = async (req, res) => {
    try {
        const { fk_session_m, fk_feeshead_m, fk_userid, feesData } = req.body;

        if (!fk_session_m || !fk_feeshead_m) {
            return res.status(400).json({
                success: false,
                message: "Session and Fees Category are required."
            });
        }

        if (!fk_userid) {
            return res.status(400).json({
                success: false,
                message: "User ID not found. Please login again."
            });
        }

        if (!Array.isArray(feesData) || feesData.length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one class fee amount must be provided."
            });
        }

        // Pass the entire payload to the service
        const result = await feesService.saveAdditionalFeesMaster(req.body);

        res.status(201).json({
            success: true,
            message: "Additional Fees Allocated Successfully!",
            data: result
        });

    } catch (error) {
        console.error("Save Additional Fees Master Error:", error);
        res.status(500).json({
            success: false,
            message: "Error saving additional fees master",
            error: error.message
        });
    }
};
//=============================================================
//ADDITIONAL FEES PAYMENT
//==================================================================

const getAddFeesStudentList = async (req, res) => {
    try {
        const { sessionId, classId, categoryId } = req.query;

        // 1. Params check karne ke liye (Terminal me dikhega)
        console.log("👉 API Hit! Params received:", { sessionId, classId, categoryId });

        const result = await feesService.getAddFeesStudentList(sessionId, classId, categoryId);

        res.status(200).json({ success: true, data: result });
    } catch (error) {
        // 2. Exact error pakadne ke liye (Yeh line sabse important hai)
        console.error("🔥 Controller Error:", error);

        res.status(500).json({ success: false, message: error.message });
    }
};

const saveAddFeesPayment = async (req, res) => {
    try {
        const payload = req.body;
        const result = await feesService.saveAddFeesPayment(payload);
        res.status(200).json({ success: true, data: result, message: "Payment saved successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


//=============================================================
// ChqBounce Charge 
//=============================================================
const getAllCharges = async (req, res) => {
    try {
        // 👉 CHANGED: Now uses feesService instead of chqService
        const data = await feesService.getAllCharges();
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || "Server Error" });
    }
};

const getChargeById = async (req, res) => {
    try {
        // 👉 CHANGED: Now uses feesService instead of chqService
        const data = await feesService.getChargeById(req.params.id);
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(404).json({ success: false, message: error.message });
    }
};

const createCharge = async (req, res) => {
    try {
        // 👉 CHANGED: Now uses feesService instead of chqService
        const data = await feesService.createCharge(req.body);
        res.status(201).json({ success: true, message: "Charge added successfully", data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateCharge = async (req, res) => {
    try {
        // 👉 CHANGED: Now uses feesService instead of chqService
        const data = await feesService.updateCharge(req.params.id, req.body);
        res.status(200).json({ success: true, message: "Charge updated successfully", data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteCharge = async (req, res) => {
    try {
        // 👉 CHANGED: Now uses feesService instead of chqService
        await feesService.deleteCharge(req.params.id, req.body.fkUserId);
        res.status(200).json({ success: true, message: "Charge deleted successfully" });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// ======================================================
// EXPORT
// ======================================================

module.exports = {
    getStudentDropdownByClass,
    getStudentFeesDetails,
    saveFeesPayment,
    getFeesCategoryList,
    saveFeesCategory,
    deleteFeesCategory,
    getFeeSubCategories,
    createFeeSubCategory,
    updateFeeSubCategory,
    deleteFeeSubCategory,
    getAllocatedFees,
    getFeeTerms,
    saveFeeAllocation,
    getAddFeesCategoryList,
    saveAddFeesCategory,
    deleteAddFeesCategory,
    saveAdditionalFeesMaster,
    getAddFeesStudentList,
    saveAddFeesPayment,
    getAllCharges,
    getChargeById,
    createCharge,
    updateCharge,
    deleteCharge


};

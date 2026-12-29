const sessionService = require(
    "../../../services/Settings/acadeMicmasters/sessionservice"
);


// ======================================================
// GET ALL SESSIONS
// ======================================================

const getSessions = async (req, res) => {

    try {

        const data =
            await sessionService.getSessions();


        res.json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Get Sessions Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });
    }
};


// ======================================================
// GET SESSION BY ID
// ======================================================

const getSessionById = async (req, res) => {

    try {

        const { id } = req.params;


        const data =
            await sessionService.getSessionById(id);


        res.json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Get Session By ID Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });
    }
};


// ======================================================
// CREATE SESSION
// ======================================================

const createSession = async (req, res) => {

    try {

        const data =
            await sessionService.createSession(
                req.body
            );


        res.status(201).json({

            success: true,

            message:
                "Session inserted successfully!",

            data: data

        });

    } catch (error) {

        console.error(
            "Create Session Error:",
            error
        );


        res.status(400).json({

            success: false,

            message: error.message

        });
    }
};


// ======================================================
// UPDATE SESSION
// ======================================================



const updateSession = async (req, res) => {
    try {
        const { id } = req.params;
        const payload = req.body;

        // Validation: Check karein ki User ID aayi hai ya nahi
        if (!payload.fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is missing. Cannot track who is updating."
            });
        }

        const data = await sessionService.updateSession(id, payload);

        res.json({
            success: true,
            message: "Session updated successfully!",
            data: data
        });

    } catch (error) {
        console.error("Update Session Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
// ======================================================
// Delete SESSION
// =====================================================
const deleteSession = async (req, res) => {
    try {
        const { id } = req.params;

        // Yahan se "|| 1" hata diya gaya hai
        const currentUserId = req.body.currentUserId;

        // Validation: Agar ID nahi aayi toh process rok dein
        if (!currentUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is missing. Cannot track who is deleting."
            });
        }

        const data = await sessionService.deleteSession(id, currentUserId);

        res.json({
            success: true,
            message: "Session deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Session Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================================
// DROPDOWN
// ======================================================

const getSessionDropdown = async (
    req,
    res
) => {

    try {

        const data =
            await sessionService.getSessionDropdown();


        res.json({

            success: true,

            data: data

        });

    } catch (error) {

        console.error(
            "Session Dropdown Error:",
            error
        );


        res.status(500).json({

            success: false,

            message: error.message

        });
    }
};


module.exports = {

    getSessions,
    getSessionById,
    createSession,
    updateSession,
    deleteSession,
    getSessionDropdown

};
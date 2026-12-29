const destinationService = require("../../../services/transport/destination/destinationService");

const getDestinations = async (req, res) => {
    try {
        const data = await destinationService.getDestinations();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Destinations Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getDestinationById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await destinationService.getDestinationById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Destination By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createDestination = async (req, res) => {
    try {
        const data = await destinationService.createDestination(req.body);
        res.status(201).json({ success: true, message: "Destination created successfully!", data: data });
    } catch (error) {
        console.error("Create Destination Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateDestination = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await destinationService.updateDestination(id, req.body);
        res.json({ success: true, message: "Destination updated successfully!", data: data });
    } catch (error) {
        console.error("Update Destination Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteDestination = async (req, res) => {
    try {
        const { id } = req.params;
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required to delete."
            });
        }

        const data = await destinationService.deleteDestination(id, fkUserId);

        res.json({
            success: true,
            message: "Destination deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Destination Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getDestinations,
    getDestinationById,
    createDestination,
    updateDestination,
    deleteDestination
};
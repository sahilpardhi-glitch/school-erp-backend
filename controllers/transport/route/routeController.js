const routeService = require("../../../services/transport/route/routeService"); // Adjust path

const getRouteDropdowns = async (req, res) => {
    try {
        const data = await routeService.getRouteDropdowns();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Route Dropdowns Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};
const getRoutes = async (req, res) => {
    try {
        const data = await routeService.getRoutes();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Routes Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getRouteById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await routeService.getRouteById(id);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Route By ID Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createRoute = async (req, res) => {
    try {
        const data = await routeService.createRoute(req.body);
        res.status(201).json({ success: true, message: "Route created successfully!", data: data });
    } catch (error) {
        console.error("Create Route Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateRoute = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await routeService.updateRoute(id, req.body);
        res.json({ success: true, message: "Route updated successfully!", data: data });
    } catch (error) {
        console.error("Update Route Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteRoute = async (req, res) => {
    try {
        const { id } = req.params;
        const fkUserId = req.body?.fkUserId;

        if (!fkUserId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required to delete."
            });
        }

        const data = await routeService.deleteRoute(id, fkUserId);

        res.json({
            success: true,
            message: "Route deleted successfully!",
            data: data
        });

    } catch (error) {
        console.error("Delete Route Error:", error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
const getRouteDropdown = async (req, res) => {
    try {
        const data = await routeService.getRouteDropdown();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Route Dropdowns Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getRouteDropdowns, // <-- Add this
    getRoutes,
    getRouteById,
    createRoute,
    updateRoute,
    deleteRoute,
    getRouteDropdown
};
const eventService = require("../../services/event/eventService");

const getEventDropdowns = async (req, res) => {
    try {
        const data = await eventService.getEventDropdowns();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Event Dropdowns Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const createEvent = async (req, res) => {
    try {
        const data = await eventService.createEvent(req.body, req.files);
        res.status(201).json({
            success: true,
            message: "Event added successfully!",
            data: data
        });
    } catch (error) {
        console.error("Create Event Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const getEvents = async (req, res) => {
    try {
        const data = await eventService.getEvents();
        res.json({ success: true, data: data });
    } catch (error) {
        console.error("Get Events Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const fkUserId = req.body?.fkUserId;
        if (!fkUserId) {
            return res.status(400).json({ success: false, message: "User ID is required to delete." });
        }
        const data = await eventService.deleteEvent(req.params.id, fkUserId);
        res.json({ success: true, message: "Event deleted successfully!", data: data });
    } catch (error) {
        console.error("Delete Event Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = {
    getEventDropdowns,
    createEvent,
    getEvents,
    deleteEvent
};
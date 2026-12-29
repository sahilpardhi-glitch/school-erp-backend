const eventRepository = require("../../repositories/event/eventRepository");

const getEventDropdowns = async () => {
    return await eventRepository.getEventDropdowns();
};

const createEvent = async (eventData, files) => {
    return await eventRepository.createEvent(eventData, files);
};

const getEvents = async () => {
    return await eventRepository.getEvents();
};

const deleteEvent = async (id, currentUserId) => {
    return await eventRepository.deleteEvent(id, currentUserId);
};

module.exports = {
    getEventDropdowns,
    createEvent,
    getEvents,
    deleteEvent
};
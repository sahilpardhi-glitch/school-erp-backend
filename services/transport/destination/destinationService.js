const destinationRepository = require("../../../repositories/transport/destination/destinationRepository"); // Adjust path

const getDestinations = async () => {
    return await destinationRepository.getDestinations();
};

const getDestinationById = async (id) => {
    const data = await destinationRepository.getDestinationById(id);
    if (!data) throw new Error("Destination not found");
    return data;
};

const createDestination = async (destinationData) => {
    return await destinationRepository.createDestination(destinationData);
};

const updateDestination = async (id, destinationData) => {
    const data = await destinationRepository.updateDestination(id, destinationData);
    if (!data) throw new Error("Destination not found to update");
    return data;
};

const deleteDestination = async (id, fkUserId) => {
    const data = await destinationRepository.deleteDestination(id, fkUserId);
    if (!data) throw new Error("Destination not found to delete");
    return data;
};

module.exports = {
    getDestinations,
    getDestinationById,
    createDestination,
    updateDestination,
    deleteDestination
};
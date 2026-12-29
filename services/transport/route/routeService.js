const routeRepository = require("../../../repositories/transport/route/routeRepository"); // Adjust path

const getRoutes = async () => await routeRepository.getRoutes();
// Add this near the top
const getRouteDropdowns = async () => await routeRepository.getRouteDropdowns();
const getRouteById = async (id) => {
    const data = await routeRepository.getRouteById(id);
    if (!data) throw new Error("Route not found");
    return data;
};

const createRoute = async (routeData) => await routeRepository.createRoute(routeData);

const updateRoute = async (id, routeData) => {
    const data = await routeRepository.updateRoute(id, routeData);
    if (!data) throw new Error("Route not found to update");
    return data;
};

const deleteRoute = async (id, fkUserId) => {
    const data = await routeRepository.deleteRoute(id, fkUserId);
    if (!data) throw new Error("Route not found to delete");
    return data;
};
const getRouteDropdown = async () => await routeRepository.getRouteDropdown();



module.exports = {
    getRouteDropdowns, // <-- Add this
    getRoutes,
    getRouteById,
    createRoute,
    updateRoute,
    deleteRoute,
    getRouteDropdown

};
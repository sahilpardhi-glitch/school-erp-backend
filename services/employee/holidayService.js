const holidayRepository = require("../../repositories/employee/holidayRepository");

const fetchHolidays = async () => {
    return await holidayRepository.getAllHolidays();
};

const fetchHolidayById = async (id) => {
    const holiday = await holidayRepository.getHolidayById(id);
    if (!holiday) {
        const error = new Error("Holiday not found.");
        error.statusCode = 404;
        throw error;
    }
    return holiday;
};
  const addHoliday = async ({ sessionId, departmentId, holidayDate, remark, fkUserId }) => {
    if (!sessionId || !departmentId || !holidayDate || !remark || !remark.trim()) {
        const error = new Error("Session, Department, Date, and Remark are required.");
        error.statusCode = 400;
        throw error;
    }

    const isDuplicate = await holidayRepository.checkDuplicateHoliday(sessionId, departmentId, holidayDate);
    if (isDuplicate) {
        const error = new Error("A holiday already exists for this session, department, and date.");
        error.statusCode = 409;
        throw error;
    }

    return await holidayRepository.createHoliday({
        sessionId,
        departmentId,
        holidayDate,
        remark: remark.trim(),
        fkUserId: fkUserId || null
    });
};

    const editHoliday = async (id, { sessionId, departmentId, holidayDate, remark, fkUserId }) => {
    if (!sessionId || !departmentId || !holidayDate || !remark || !remark.trim()) {
        const error = new Error("Session, Department, Date, and Remark are required.");
        error.statusCode = 400;
        throw error;
    }

    const isDuplicate = await holidayRepository.checkDuplicateHoliday(sessionId, departmentId, holidayDate, id);
    if (isDuplicate) {
        const error = new Error("Another holiday already exists for this session, department, and date.");
        error.statusCode = 409;
        throw error;
    }

    const updated = await holidayRepository.updateHoliday(id, {
        sessionId,
        departmentId,
        holidayDate,
        remark: remark.trim(),
        fkUserId: fkUserId || null
    });

    if (!updated) {
        const error = new Error("Holiday not found.");
        error.statusCode = 404;
        throw error;
    }

    return updated;
};
const removeHoliday = async (id) => {
    const deleted = await holidayRepository.deleteHoliday(id);
    if (!deleted) {
        const error = new Error("Holiday not found.");
        error.statusCode = 404;
        throw error;
    }
    return deleted;
};

module.exports = {
    fetchHolidays,
    fetchHolidayById,
    addHoliday,
    editHoliday,
    removeHoliday
};
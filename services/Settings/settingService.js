const settingRepository = require("../../repositories/settings/settingRepository");

const getSettings = async () => {
    return await settingRepository.getSettings();
};

const getSettingById = async (id) => {
    return await settingRepository.getSettingById(id);
};

const createSetting = async (data, files) => {
    return await settingRepository.createSetting(data, files);
};

const updateSetting = async (id, data, files) => {
    return await settingRepository.updateSetting(id, data, files);
};

const deleteSetting = async (id, fkUserId) => {
    return await settingRepository.deleteSetting(id, fkUserId);
};

module.exports = { getSettings, getSettingById, createSetting, updateSetting, deleteSetting };
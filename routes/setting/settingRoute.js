const express = require('express');
const router = express.Router();
const settingController = require('../../controllers/Settings/settingController');
const dynamicUpload = require("../../middleware/uploadMiddleware.js");

// Uses your dynamic uploader to save initially to 'uploads/school/temp'
const upload = dynamicUpload("school/temp");

const cpUpload = upload.fields([
    { name: 'logo', maxCount: 1 }
]);

router.get('/', settingController.getSettings);
router.get('/:id', settingController.getSettingById);
router.post('/', cpUpload, settingController.createSetting);
router.put('/:id', cpUpload, settingController.updateSetting);
router.delete('/:id', settingController.deleteSetting);

module.exports = router;
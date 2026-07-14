const express = require('express');
const router = express.Router();
const cvsController = require('./cvs.controller');
const { protect } = require('../../middlewares/auth.middleware');
const upload = require('../../middlewares/upload.middleware');

router.use(protect);

router.get('/', cvsController.getCVs);
router.post('/upload', upload.single('cv'), cvsController.uploadCV);

module.exports = router;

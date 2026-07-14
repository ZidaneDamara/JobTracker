const express = require('express');
const router = express.Router();
const tagsController = require('./tags.controller');
const { protect } = require('../../middlewares/auth.middleware');

router.use(protect);

router.get('/', tagsController.getTags);
router.post('/', tagsController.createTag);

module.exports = router;

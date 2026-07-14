const express = require('express');
const router = express.Router();
const jobController = require('./job.controller');
const { protect } = require('../../middlewares/auth.middleware');

router.use(protect);

// Jobs CRUD
router.get('/', jobController.getJobs);
router.post('/', jobController.createJob);
router.put('/:id', jobController.updateJob);
router.delete('/:id', jobController.deleteJob);

// Job Stages
router.get('/:id/stages', jobController.getJobStages);
router.post('/:id/stages', jobController.addJobStage);

module.exports = router;

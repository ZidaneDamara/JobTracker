const jobsService = require('./job.service');
const { jobCreateSchema, jobUpdateSchema, stageCreateSchema } = require('./job.validation');
const { successResponse, errorResponse } = require('../../utils/response');

const getJobs = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { status, jobType, location, source, tag, search } = req.query;

    const jobs = await jobsService.getJobs(userId, {
      status,
      jobType,
      location,
      source,
      tag,
      search,
    });

    return successResponse(res, 'Jobs retrieved successfully', jobs);
  } catch (error) {
    next(error);
  }
};

const createJob = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const parseResult = jobCreateSchema.safeParse(req.body);

    if (!parseResult.success) {
      return errorResponse(res, 'Validation error', 400, parseResult.error.flatten().fieldErrors);
    }

    const job = await jobsService.createJob(userId, parseResult.data);
    return successResponse(res, 'Job created successfully', job, 201);
  } catch (error) {
    next(error);
  }
};

const updateJob = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const parseResult = jobUpdateSchema.safeParse(req.body);

    if (!parseResult.success) {
      return errorResponse(res, 'Validation error', 400, parseResult.error.flatten().fieldErrors);
    }

    const job = await jobsService.updateJob(userId, id, parseResult.data);
    return successResponse(res, 'Job updated successfully', job);
  } catch (error) {
    next(error);
  }
};

const deleteJob = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await jobsService.deleteJob(userId, id);
    return successResponse(res, 'Job deleted successfully');
  } catch (error) {
    next(error);
  }
};

// --- Job Stages Controllers ---

const addJobStage = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params; // jobId
    const parseResult = stageCreateSchema.safeParse(req.body);

    if (!parseResult.success) {
      return errorResponse(res, 'Validation error', 400, parseResult.error.flatten().fieldErrors);
    }

    const stage = await jobsService.addJobStage(userId, id, parseResult.data);
    return successResponse(res, 'Job stage added successfully', stage, 201);
  } catch (error) {
    next(error);
  }
};

const getJobStages = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params; // jobId

    const stages = await jobsService.getJobStages(userId, id);
    return successResponse(res, 'Job stages retrieved successfully', stages);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  addJobStage,
  getJobStages,
};

const tagsService = require('./tags.service');
const { successResponse, errorResponse } = require('../../utils/response');

const getTags = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const tags = await tagsService.getTags(userId);
    return successResponse(res, 'Tags retrieved successfully', tags);
  } catch (error) {
    next(error);
  }
};

const createTag = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return errorResponse(res, 'Tag name is required', 400);
    }

    const tag = await tagsService.createTag(userId, { name });
    return successResponse(res, 'Tag created successfully', tag, 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTags,
  createTag,
};

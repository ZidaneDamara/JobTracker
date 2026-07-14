const cvsService = require('./cvs.service');
const { successResponse, errorResponse } = require('../../utils/response');

const getCVs = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const cvs = await cvsService.getCVs(userId);
    return successResponse(res, 'CVs retrieved successfully', cvs);
  } catch (error) {
    next(error);
  }
};

const uploadCV = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const file = req.file;

    if (!file) {
      return errorResponse(res, 'Please upload a PDF file', 400);
    }

    const fileUrl = `/uploads/${file.filename}`;
    const fileName = file.originalname;

    const cv = await cvsService.createCV(userId, { fileUrl, fileName });
    return successResponse(res, 'CV uploaded successfully', cv, 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCVs,
  uploadCV,
};

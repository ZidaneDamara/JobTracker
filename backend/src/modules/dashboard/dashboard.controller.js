const dashboardService = require('./dashboard.service');
const { successResponse } = require('../../utils/response');

const getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const stats = await dashboardService.getDashboardStats(userId);
    return successResponse(res, 'Dashboard statistics retrieved successfully', stats);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
};

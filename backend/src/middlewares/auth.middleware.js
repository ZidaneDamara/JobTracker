const { verifyToken } = require('../utils/jwt');
const { errorResponse } = require('../utils/response');

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(res, 'Not authorized, token missing', 401);
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    return errorResponse(res, 'Not authorized, token invalid or expired', 401);
  }

  req.user = decoded; // { id, email }
  next();
};

module.exports = {
  protect,
};

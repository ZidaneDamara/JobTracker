const authService = require('./auth.service');
const { registerSchema, loginSchema } = require('./auth.validation');
const { successResponse, errorResponse } = require('../../utils/response');

const register = async (req, res, next) => {
  try {
    const parseResult = registerSchema.safeParse(req.body);
    if (!parseResult.success) {
      return errorResponse(res, 'Validation error', 400, parseResult.error.flatten().fieldErrors);
    }

    const result = await authService.register(parseResult.data);
    return successResponse(res, 'User registered successfully', result, 201);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const parseResult = loginSchema.safeParse(req.body);
    if (!parseResult.success) {
      return errorResponse(res, 'Validation error', 400, parseResult.error.flatten().fieldErrors);
    }

    const result = await authService.login(parseResult.data);
    return successResponse(res, 'Login successful', result, 200);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
};

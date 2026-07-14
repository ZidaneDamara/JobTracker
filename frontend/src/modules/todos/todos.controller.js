const todosService = require('./todos.service');
const { successResponse } = require('../../utils/response');

const getTodos = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const todos = await todosService.getTodos(userId);
    return successResponse(res, 'Todos retrieved successfully', todos);
  } catch (error) {
    next(error);
  }
};

const createTodo = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { title, dueDate } = req.body;

    if (!title || title.trim() === '') {
      const err = new Error('Title is required');
      err.statusCode = 400;
      throw err;
    }

    const todo = await todosService.createTodo(userId, { title, dueDate });
    return successResponse(res, 'Todo created successfully', todo, 201);
  } catch (error) {
    next(error);
  }
};

const updateTodo = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { title, isCompleted, dueDate } = req.body;

    const todo = await todosService.updateTodo(userId, id, { title, isCompleted, dueDate });
    return successResponse(res, 'Todo updated successfully', todo);
  } catch (error) {
    next(error);
  }
};

const deleteTodo = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await todosService.deleteTodo(userId, id);
    return successResponse(res, 'Todo deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
};

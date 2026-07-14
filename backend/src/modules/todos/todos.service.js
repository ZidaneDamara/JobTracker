const prisma = require('../../config/db');

const getTodos = async (userId) => {
  return prisma.todo.findMany({
    where: { userId },
    orderBy: [
      { isCompleted: 'asc' },
      { dueDate: 'asc' },
      { createdAt: 'desc' },
    ],
  });
};

const createTodo = async (userId, { title, dueDate }) => {
  return prisma.todo.create({
    data: {
      userId,
      title,
      dueDate: dueDate ? new Date(dueDate) : null,
    },
  });
};

const updateTodo = async (userId, id, { title, isCompleted, dueDate }) => {
  // Ensure the todo belongs to the user
  const todo = await prisma.todo.findFirst({
    where: { id, userId },
  });

  if (!todo) {
    const error = new Error('Todo not found');
    error.statusCode = 404;
    throw error;
  }

  const updateData = {};
  if (title !== undefined) updateData.title = title;
  if (isCompleted !== undefined) updateData.isCompleted = isCompleted;
  if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;

  return prisma.todo.update({
    where: { id },
    data: updateData,
  });
};

const deleteTodo = async (userId, id) => {
  // Ensure the todo belongs to the user
  const todo = await prisma.todo.findFirst({
    where: { id, userId },
  });

  if (!todo) {
    const error = new Error('Todo not found');
    error.statusCode = 404;
    throw error;
  }

  return prisma.todo.delete({
    where: { id },
  });
};

module.exports = {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
};

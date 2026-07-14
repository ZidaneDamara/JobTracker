const express = require('express');
const router = express.Router();
const todosController = require('./todos.controller');
const { protect } = require('../../middlewares/auth.middleware');

router.use(protect);

router.get('/', todosController.getTodos);
router.post('/', todosController.createTodo);
router.put('/:id', todosController.updateTodo);
router.delete('/:id', todosController.deleteTodo);

module.exports = router;

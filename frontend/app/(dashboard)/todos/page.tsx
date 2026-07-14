'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../../lib/axios';
import { Todo } from '../../../types';
import { useToast } from '../../../store/toastStore';
import { CheckSquare, Trash2, Plus, Calendar, Square, CheckSquare2, Sparkles, CheckSquare as CheckedBox } from 'lucide-react';
import { formatDate } from '../../../lib/utils';

export default function TodosPage() {
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  // Form state
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');

  // Fetch todos list
  const { data: todos = [], isLoading } = useQuery<Todo[]>({
    queryKey: ['todos'],
    queryFn: async () => {
      const res = await axiosInstance.get('/todos');
      return res.data.data;
    },
  });

  // Mutations
  const createTodoMutation = useMutation({
    mutationFn: async (data: any) => {
      return axiosInstance.post('/todos', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      success('Task Added', 'Successfully registered a new action item.');
      setTitle('');
      setDueDate('');
    },
    onError: (err: any) => {
      toastError('Failed to create task', err.response?.data?.message || 'Error occurred.');
    },
  });

  const toggleTodoMutation = useMutation({
    mutationFn: async ({ id, isCompleted }: { id: string; isCompleted: boolean }) => {
      return axiosInstance.put(`/todos/${id}`, { isCompleted });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
    onError: (err: any) => {
      toastError('Update Failed', err.response?.data?.message || 'Failed to update task.');
    },
  });

  const deleteTodoMutation = useMutation({
    mutationFn: async (id: string) => {
      return axiosInstance.delete(`/todos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      success('Task Deleted', 'Action item removed.');
    },
    onError: (err: any) => {
      toastError('Delete Failed', err.response?.data?.message || 'Failed to delete task.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    createTodoMutation.mutate({
      title: title.trim(),
      dueDate: dueDate || null,
    });
  };

  const handleToggle = (id: string, currentCompleted: boolean) => {
    toggleTodoMutation.mutate({ id, isCompleted: !currentCompleted });
  };

  const handleDelete = (id: string) => {
    deleteTodoMutation.mutate(id);
  };

  const pendingTodos = todos.filter(t => !t.isCompleted);
  const completedTodos = todos.filter(t => t.isCompleted);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-sans tracking-tight">Tasks & Action Items</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Keep track of your job search tasks and deadlines.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        
        {/* Left Side: Create Task Form (2 cols) */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Add New Task</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Prepare for Google technical test"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs flex items-center gap-1 font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  Optional Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
                />
              </div>

              <button
                type="submit"
                disabled={createTodoMutation.isPending || !title.trim()}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{createTodoMutation.isPending ? 'Saving...' : 'Add Task'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Task Lists (3 cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-6 min-h-[420px]">
          
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3 shrink-0">
            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Tasks Checklist</h3>
            <span className="text-xs bg-indigo-50 text-indigo-655 dark:bg-indigo-950/40 dark:text-indigo-400 px-2.5 py-0.5 rounded-full font-semibold">
              {pendingTodos.length} pending
            </span>
          </div>

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-zinc-400">
              <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Syncing checklist...</span>
            </div>
          ) : todos.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-400 dark:text-zinc-1000 italic border border-dashed border-zinc-300 dark:border-zinc-800 rounded-xl p-4">
              All caught up! No tasks in checklist.
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Pending List */}
              {pendingTodos.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Pending Action Items</h4>
                  <div className="space-y-2.5">
                    {pendingTodos.map((todo) => {
                      const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date();
                      return (
                        <div
                          key={todo.id}
                          className="flex items-start justify-between gap-4 p-3 bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/50 dark:border-zinc-800 rounded-xl hover:bg-zinc-100/50 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <button
                              onClick={() => handleToggle(todo.id, todo.isCompleted)}
                              className="p-0.5 mt-0.5 rounded text-zinc-400 hover:text-indigo-600"
                            >
                              <Square className="w-5 h-5 shrink-0" />
                            </button>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 leading-snug">{todo.title}</p>
                              {todo.dueDate && (
                                <span className={`inline-flex items-center gap-1 mt-1 text-[10px] font-semibold px-2 py-0.5 rounded ${
                                  isOverdue
                                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-450'
                                    : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                                }`}>
                                  <Calendar className="w-3 h-3" />
                                  <span>Due {formatDate(todo.dueDate)} {isOverdue && '(Overdue)'}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={() => handleDelete(todo.id)}
                            className="p-1 text-zinc-400 hover:text-rose-600 shrink-0 self-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors"
                            title="Delete task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Completed List */}
              {completedTodos.length > 0 && (
                <div className="space-y-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Completed Tasks</h4>
                  <div className="space-y-2.5">
                    {completedTodos.map((todo) => (
                      <div
                        key={todo.id}
                        className="flex items-start justify-between gap-4 p-3 bg-zinc-50/40 dark:bg-zinc-900/30 border border-zinc-200/20 dark:border-zinc-800/30 rounded-xl opacity-60 hover:opacity-85 transition-opacity"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <button
                            onClick={() => handleToggle(todo.id, todo.isCompleted)}
                            className="p-0.5 mt-0.5 rounded text-emerald-600 dark:text-emerald-500"
                          >
                            <CheckSquare2 className="w-5 h-5 shrink-0" />
                          </button>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold line-through text-zinc-500 leading-snug">{todo.title}</p>
                            {todo.dueDate && (
                              <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-medium bg-zinc-100/50 dark:bg-zinc-800/50 text-zinc-400 px-2 py-0.5 rounded">
                                <Calendar className="w-3 h-3" />
                                <span>Completed</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleDelete(todo.id)}
                          className="p-1 text-zinc-400 hover:text-rose-600 shrink-0 self-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors"
                          title="Delete task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

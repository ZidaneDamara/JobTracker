'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../../lib/axios';
import { Job } from '../../../types';
import { useToast } from '../../../store/toastStore';
import JobFormModal from '../../../components/jobs/job-form-modal';
import JobDetailModal from '../../../components/jobs/job-detail-modal';
import { Calendar, Bell, Plus, Eye, Tag, AlertCircle } from 'lucide-react';
import { cn, formatDate } from '../../../lib/utils';

const COLUMNS = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];

export default function KanbanPage() {
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();
  
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [prefilledStatus, setPrefilledStatus] = useState('Applied');
  const [draggedOverColumn, setDraggedOverColumn] = useState<string | null>(null);

  // Fetch Jobs
  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ['jobs'],
    queryFn: async () => {
      const res = await axiosInstance.get('/jobs');
      return res.data.data;
    },
  });

  // Update status mutation (triggered on drop)
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return axiosInstance.put(`/jobs/${id}`, { status });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      const updatedJob = res.data.data;
      success('Status Updated', `${updatedJob.companyName} is now in ${updatedJob.status}.`);
    },
    onError: (err: any) => {
      toastError('Update Failed', err.response?.data?.message || 'Failed to update job status.');
    },
  });

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, col: string) => {
    e.preventDefault();
    setDraggedOverColumn(col);
  };

  const handleDragLeave = () => {
    setDraggedOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    setDraggedOverColumn(null);
    const id = e.dataTransfer.getData('text/plain');
    if (!id) return;

    // Check if job already has this status
    const currentJob = jobs.find(j => j.id === id);
    if (currentJob && currentJob.status === targetStatus) return;

    updateStatusMutation.mutate({ id, status: targetStatus });
  };

  const handleOpenDetail = (id: string) => {
    setSelectedJobId(id);
    setDetailOpen(true);
  };

  const handleOpenCreate = (statusName: string) => {
    setEditingJob(null);
    setPrefilledStatus(statusName);
    setFormOpen(true);
  };

  const handleOpenEdit = (job: Job) => {
    setEditingJob(job);
    setDetailOpen(false);
    setFormOpen(true);
  };

  // Group jobs by column status
  const getJobsByColumn = (status: string) => {
    // If a job's status doesn't match one of our columns (like Ghosted), we can put it in the closest logical column, or map it.
    // Let's filter strictly by column for this view.
    return jobs.filter(j => j.status.toLowerCase() === status.toLowerCase());
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-sans tracking-tight">Kanban Flow</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Drag and drop job cards to update their status stages.</p>
      </div>

      {isLoading ? (
        <div className="flex h-[50vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-zinc-500">Loading flow board...</p>
          </div>
        </div>
      ) : (
        /* Board Scroll Container */
        <div className="flex gap-5 overflow-x-auto pb-6 pt-1 items-start min-h-[65vh]">
          {COLUMNS.map((col) => {
            const columnJobs = getJobsByColumn(col);
            const isDraggingOver = draggedOverColumn === col;

            return (
              <div
                key={col}
                onDragOver={(e) => handleDragOver(e, col)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col)}
                className={cn(
                  "w-72 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shrink-0 flex flex-col max-h-[60vh] transition-all duration-200",
                  isDraggingOver && "ring-2 ring-indigo-500/50 bg-indigo-50/10 dark:bg-indigo-950/10 border-indigo-300"
                )}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-zinc-800 dark:text-zinc-200">{col}</span>
                    <span className="text-xs bg-zinc-200 dark:bg-zinc-800 px-2 py-0.5 rounded-full font-bold text-zinc-500 dark:text-zinc-400">
                      {columnJobs.length}
                    </span>
                  </div>
                  <button
                    onClick={() => handleOpenCreate(col)}
                    className="p-1 rounded-lg text-zinc-400 hover:text-indigo-600 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Cards List */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 min-h-[150px]">
                  {columnJobs.length === 0 ? (
                    <div className="h-28 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-xl flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-500 p-4 text-center">
                      <p className="text-[10px] leading-tight italic">Drag card here or click '+' to track</p>
                    </div>
                  ) : (
                    columnJobs.map((job) => {
                      // Check for overdue reminder
                      const isOverdue = job.reminderDate && new Date(job.reminderDate) < new Date();
                      
                      return (
                        <div
                          key={job.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, job.id)}
                          onClick={() => handleOpenDetail(job.id)}
                          className="bg-white dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800 p-4 rounded-xl shadow-sm hover:shadow hover:border-zinc-300 dark:hover:border-zinc-700 cursor-grab active:cursor-grabbing transition-all space-y-3 relative group"
                        >
                          {/* Eye trigger */}
                          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Eye className="w-4 h-4 text-zinc-400 hover:text-indigo-600" />
                          </div>

                          <div className="pr-5">
                            <h4 className="font-bold text-xs text-zinc-900 dark:text-zinc-100 leading-snug truncate">
                              {job.position}
                            </h4>
                            <p className="text-[10px] text-zinc-450 dark:text-zinc-400 truncate">{job.companyName}</p>
                          </div>

                          {/* Meta line */}
                          <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-400">
                            <span>{job.jobType}</span>
                            <span>{formatDate(job.applicationDate)}</span>
                          </div>

                          {/* Tags line */}
                          {job.jobTags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {job.jobTags.slice(0, 2).map((jt) => (
                                <span key={jt.id} className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-medium bg-zinc-50 dark:bg-zinc-900 text-zinc-1000 dark:text-zinc-400 border border-zinc-200/40 dark:border-zinc-800">
                                  <Tag className="w-2 h-2 text-indigo-400 shrink-0" />
                                  {jt.tag.name}
                                </span>
                              ))}
                              {job.jobTags.length > 2 && (
                                <span className="text-[8px] text-zinc-400 font-semibold self-center">
                                  +{job.jobTags.length - 2}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Reminder Indicator */}
                          {job.reminderDate && (
                            <div className={cn(
                              "flex items-center gap-1 text-[9px] font-semibold px-2 py-0.5 rounded-lg w-max shadow-sm border",
                              isOverdue
                                ? "bg-rose-50 text-rose-700 border-rose-200/50 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30"
                                : "bg-indigo-50 text-indigo-700 border-indigo-100/50 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30"
                            )}>
                              {isOverdue ? (
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <Calendar className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span>Follow-up {formatDate(job.reminderDate)}</span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dialog modals */}
      <JobFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        jobToEdit={editingJob}
        initialStatus={prefilledStatus}
      />

      <JobDetailModal
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
        jobId={selectedJobId}
        onEdit={handleOpenEdit}
      />
    </div>
  );
}

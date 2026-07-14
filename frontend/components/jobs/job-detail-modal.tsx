'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance, { API_BASE_URL } from '../../lib/axios';
import { useToast } from '../../store/toastStore';
import { Job, JobStage } from '../../types';
import { X, Calendar, DollarSign, MapPin, Tag, Link2, Plus, Clock, FileDown, Trash2 } from 'lucide-react';
import { formatDate, formatCurrency } from '../../lib/utils';

interface JobDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string | null;
  onEdit: (job: Job) => void;
}

export default function JobDetailModal({ isOpen, onClose, jobId, onEdit }: JobDetailModalProps) {
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();
  
  // Timeline entry state
  const [stageName, setStageName] = useState('CV Screening');
  const [stageDate, setStageDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [stageNotes, setStageNotes] = useState('');
  const [showAddStage, setShowAddStage] = useState(false);

  // Fetch job details
  const { data: job, isLoading } = useQuery<Job>({
    queryKey: ['jobs', jobId],
    queryFn: async () => {
      const res = await axiosInstance.get(`/jobs`);
      // Find the specific job from the list
      const list: Job[] = res.data.data;
      return list.find(j => j.id === jobId) as Job;
    },
    enabled: !!jobId && isOpen,
  });

  // Deletion Mutation
  const deleteMutation = useMutation({
    mutationFn: async () => {
      return axiosInstance.delete(`/jobs/${jobId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      success('Job Deleted', 'Job application tracking stopped.');
      onClose();
    },
    onError: (err: any) => {
      toastError('Failed to delete job', err.response?.data?.message || 'Error occurred.');
    },
  });

  // Add Stage Mutation
  const addStageMutation = useMutation({
    mutationFn: async (data: any) => {
      return axiosInstance.post(`/jobs/${jobId}/stages`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['jobs', jobId] });
      success('Timeline Updated', 'Interview progress stage logged successfully.');
      setStageNotes('');
      setShowAddStage(false);
    },
    onError: (err: any) => {
      toastError('Failed to log stage', err.response?.data?.message || 'Error occurred.');
    },
  });

  const handleAddStageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stageName || !stageDate) return;

    addStageMutation.mutate({
      stageName,
      date: stageDate,
      notes: stageNotes || null,
    });
  };

  if (!isOpen || !jobId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} />

      {/* Dialog Container */}
      <div className="relative w-full max-w-4xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl rounded-2xl overflow-hidden max-h-[92vh] flex flex-col animate-in scale-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
          <div>
            <h3 className="text-xl font-bold text-zinc-950 dark:text-zinc-50 leading-none mb-1">
              {isLoading ? 'Loading...' : `${job?.position} @ ${job?.companyName}`}
            </h3>
            {!isLoading && job && (
              <span className={`inline-flex items-center px-2 py-0.5 mt-1 rounded-full text-xs font-semibold ${
                job.status === 'Offer' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-350' :
                job.status === 'Rejected' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-350' :
                job.status === 'Ghosted' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-350' :
                'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-350'
              }`}>
                {job.status}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-650 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex-1 p-12 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-zinc-400">Loading details...</p>
          </div>
        ) : !job ? (
          <div className="flex-1 p-12 text-center text-zinc-400">
            Error loading job application details.
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
            
            {/* Left side - Meta details (3 cols) */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* Info grid */}
              <div className="grid grid-cols-2 gap-4 bg-zinc-50/70 dark:bg-zinc-900/40 p-4 rounded-2xl border border-zinc-200/40 dark:border-zinc-800">
                <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                  <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div>
                    <p className="text-xs text-zinc-400">Location</p>
                    <p className="font-semibold text-zinc-855 dark:text-zinc-200">{job.city}, {job.province}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                  <Clock className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div>
                    <p className="text-xs text-zinc-400">Job Type</p>
                    <p className="font-semibold text-zinc-855 dark:text-zinc-200">{job.jobType}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                  <DollarSign className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div>
                    <p className="text-xs text-zinc-400">Salary</p>
                    <p className="font-semibold text-zinc-855 dark:text-zinc-200">
                      {job.salaryMin > 0 ? `${formatCurrency(job.salaryMin)} - ${formatCurrency(job.salaryMax)}` : 'Not disclosed'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                  <Link2 className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div>
                    <p className="text-xs text-zinc-400">Applied Via</p>
                    <p className="font-semibold text-zinc-855 dark:text-zinc-200">{job.applyBy} ({job.source})</p>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Associated Tags</h4>
                <div className="flex flex-wrap gap-1.5">
                  {job.jobTags.length === 0 ? (
                    <span className="text-xs text-zinc-400 dark:text-zinc-500 italic">No tags attached.</span>
                  ) : (
                    job.jobTags.map(jt => (
                      <span key={jt.id} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-350 border border-zinc-200/40 dark:border-zinc-700/50">
                        <Tag className="w-3 h-3 text-indigo-500" />
                        {jt.tag.name}
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Notes & Details</h4>
                <div className="p-4 bg-zinc-50/50 dark:bg-zinc-900/20 border border-zinc-200/50 dark:border-zinc-800/80 rounded-xl text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 min-h-[80px] whitespace-pre-wrap">
                  {job.notes || 'No custom notes provided for this job application.'}
                </div>
              </div>

              {/* Selected CV */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Associated Resume (CV)</h4>
                {job.cv ? (
                  <div className="p-4 bg-indigo-50/30 border border-indigo-100/50 dark:bg-indigo-950/10 dark:border-indigo-900/30 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                        <FileDown className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate dark:text-zinc-200">{job.cv.fileName}</p>
                        <p className="text-xs text-zinc-400 dark:text-zinc-500">Uploaded {formatDate(job.cv.createdAt)}</p>
                      </div>
                    </div>
                    <a
                      href={`${API_BASE_URL.replace('/api', '')}${job.cv.fileUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
                    >
                      Open PDF
                    </a>
                  </div>
                ) : (
                  <span className="text-xs text-zinc-400 dark:text-zinc-500 italic">No resume linked. You can edit the job to associate a CV version.</span>
                )}
              </div>
            </div>

            {/* Right side - Timeline (2 cols) */}
            <div className="lg:col-span-2 space-y-6 lg:border-l lg:border-zinc-200/40 lg:dark:border-zinc-800 lg:pl-8">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Interview Timeline</h4>
                {!showAddStage && (
                  <button
                    onClick={() => setShowAddStage(true)}
                    className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Log
                  </button>
                )}
              </div>

              {/* Add stage mini form */}
              {showAddStage && (
                <form onSubmit={handleAddStageSubmit} className="p-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-3 animate-in slide-in-from-top duration-250">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-450 dark:text-zinc-400 uppercase">Stage</label>
                    <select
                      value={stageName}
                      onChange={(e) => setStageName(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs"
                    >
                      {['CV Screening', 'HR Interview', 'User Interview', 'Technical Test', 'Offer', 'Rejected', 'Ghosted'].map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-450 dark:text-zinc-400 uppercase">Date</label>
                    <input
                      type="date"
                      required
                      value={stageDate}
                      onChange={(e) => setStageDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-450 dark:text-zinc-400 uppercase">Stage Notes</label>
                    <textarea
                      rows={2}
                      value={stageNotes}
                      onChange={(e) => setStageNotes(e.target.value)}
                      placeholder="Feedback, interviewer details..."
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1.5">
                    <button
                      type="button"
                      onClick={() => setShowAddStage(false)}
                      className="px-2.5 py-1 rounded bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-[10px] font-semibold text-zinc-700 dark:text-zinc-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={addStageMutation.isPending}
                      className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-semibold shadow-sm"
                    >
                      Save Stage
                    </button>
                  </div>
                </form>
              )}

              {/* Timeline Cards */}
              <div className="relative border-l border-zinc-200 dark:border-zinc-800 pl-4 space-y-6">
                {job.stages.map((stage) => (
                  <div key={stage.id} className="relative">
                    {/* Circle badge indicator */}
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 dark:bg-indigo-400 border border-white dark:border-zinc-900 shadow-sm" />
                    
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">{stage.stageName}</span>
                        <span className="text-[10px] font-medium text-zinc-400">{formatDate(stage.date)}</span>
                      </div>
                      {stage.notes && (
                        <p className="text-xs text-zinc-1000 dark:text-zinc-400 leading-normal bg-zinc-50/50 dark:bg-zinc-900/30 p-2 rounded-lg border border-zinc-200/20 dark:border-zinc-800/50 whitespace-pre-wrap">
                          {stage.notes}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex items-center justify-between">
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to stop tracking this job application? This action cannot be undone.')) {
                deleteMutation.mutate();
              }
            }}
            disabled={deleteMutation.isPending}
            className="flex items-center gap-1.5 px-3 py-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/25 rounded-xl text-xs font-semibold border border-transparent hover:border-rose-200/30 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete Track
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-sm font-semibold text-zinc-600 dark:text-zinc-300 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                if (job) {
                  onEdit(job);
                }
              }}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-md transition-colors"
            >
              Edit Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

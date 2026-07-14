'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../lib/axios';
import { useToast } from '../../store/toastStore';
import { Job, CV } from '../../types';
import { X, Calendar, AlertCircle } from 'lucide-react';

interface JobFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobToEdit?: Job | null;
  initialStatus?: string; // For Kanban column prefill
}

export default function JobFormModal({ isOpen, onClose, jobToEdit, initialStatus }: JobFormModalProps) {
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  // Form Fields
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [jobType, setJobType] = useState<string>('Full Time');
  const [applicationDate, setApplicationDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState('Applied');
  const [source, setSource] = useState('LinkedIn');
  const [applyBy, setApplyBy] = useState<string>('LinkedIn');
  const [salaryMin, setSalaryMin] = useState(0);
  const [salaryMax, setSalaryMax] = useState(0);
  const [notes, setNotes] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [cvId, setCvId] = useState<string>('');
  const [reminderDate, setReminderDate] = useState('');

  // Fetch CVs list
  const { data: cvs = [] } = useQuery<CV[]>({
    queryKey: ['cvs'],
    queryFn: async () => {
      const res = await axiosInstance.get('/cv');
      return res.data.data;
    },
    enabled: isOpen,
  });

  // Populate data in edit mode
  useEffect(() => {
    if (jobToEdit) {
      setCompanyName(jobToEdit.companyName);
      setPosition(jobToEdit.position);
      setProvince(jobToEdit.province);
      setCity(jobToEdit.city);
      setJobType(jobToEdit.jobType);
      setApplicationDate(new Date(jobToEdit.applicationDate).toISOString().split('T')[0]);
      setStatus(jobToEdit.status);
      setSource(jobToEdit.source);
      setApplyBy(jobToEdit.applyBy);
      setSalaryMin(jobToEdit.salaryMin);
      setSalaryMax(jobToEdit.salaryMax);
      setNotes(jobToEdit.notes || '');
      setTagInput(jobToEdit.jobTags.map(jt => jt.tag.name).join(', '));
      setCvId(jobToEdit.cvId || '');
      setReminderDate(jobToEdit.reminderDate ? new Date(jobToEdit.reminderDate).toISOString().split('T')[0] : '');
    } else {
      // Reset form
      setCompanyName('');
      setPosition('');
      setProvince('');
      setCity('');
      setJobType('Full Time');
      setApplicationDate(new Date().toISOString().split('T')[0]);
      setStatus(initialStatus || 'Applied');
      setSource('LinkedIn');
      setApplyBy('LinkedIn');
      setSalaryMin(0);
      setSalaryMax(0);
      setNotes('');
      setTagInput('');
      setCvId('');
      setReminderDate('');
    }
  }, [jobToEdit, initialStatus, isOpen]);

  // Mutations
  const createJobMutation = useMutation({
    mutationFn: async (data: any) => {
      return axiosInstance.post('/jobs', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      success('Job Created', 'Successfully tracked a new job application.');
      onClose();
    },
    onError: (err: any) => {
      toastError('Failed to create job', err.response?.data?.message || 'Error occurred.');
    },
  });

  const updateJobMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return axiosInstance.put(`/jobs/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      success('Job Updated', 'Job details saved successfully.');
      onClose();
    },
    onError: (err: any) => {
      toastError('Failed to update job', err.response?.data?.message || 'Error occurred.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!companyName || !position || !province || !city) {
      toastError('Validation Error', 'Please fill out all required fields.');
      return;
    }

    if (salaryMin > salaryMax && salaryMax > 0) {
      toastError('Validation Error', 'Minimum salary cannot exceed maximum.');
      return;
    }

    const tagsArray = tagInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const payload = {
      companyName,
      position,
      province,
      city,
      jobType,
      applicationDate,
      status,
      source,
      applyBy,
      salaryMin: Number(salaryMin),
      salaryMax: Number(salaryMax),
      notes: notes || null,
      tags: tagsArray,
      cvId: cvId || null,
      reminderDate: reminderDate || null,
    };

    if (jobToEdit) {
      updateJobMutation.mutate({ id: jobToEdit.id, data: payload });
    } else {
      createJobMutation.mutate(payload);
    }
  };

  if (!isOpen) return null;

  const isMutating = createJobMutation.isPending || updateJobMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} />

      {/* Dialog Container */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in scale-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            {jobToEdit ? 'Edit Job Application' : 'Track New Job'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content - Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Company & Position */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Google, Stripe, etc."
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Job Position *
              </label>
              <input
                type="text"
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Frontend Developer, PM, etc."
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              />
            </div>
          </div>

          {/* Location Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Province *
              </label>
              <input
                type="text"
                required
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                placeholder="e.g. DKI Jakarta"
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Jakarta Selatan"
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              />
            </div>
          </div>

          {/* Job Type & Application Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Job Type *
              </label>
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              >
                {['Full Time', 'Part Time', 'WFH', 'Intern', 'Management Trainee'].map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Application Date *
              </label>
              <input
                type="date"
                required
                value={applicationDate}
                onChange={(e) => setApplicationDate(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              />
            </div>
          </div>

          {/* Status, Source, and Apply By */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Application Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              >
                {['Applied', 'Screening', 'Interview', 'Offer', 'Rejected', 'Ghosted'].map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Source *
              </label>
              <input
                type="text"
                required
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="LinkedIn, JobStreet, IG..."
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Apply Method *
              </label>
              <select
                value={applyBy}
                onChange={(e) => setApplyBy(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              >
                {['LinkedIn', 'Gform', 'Gmail', 'Jobstreet', 'Careers Portal', 'Kalibr', 'Magenta'].map(method => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Salary Range (Min & Max) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Salary Range (Min) ($ / month)
              </label>
              <input
                type="number"
                min="0"
                value={salaryMin}
                onChange={(e) => setSalaryMin(Number(e.target.value))}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Salary Range (Max) ($ / month)
              </label>
              <input
                type="number"
                min="0"
                value={salaryMax}
                onChange={(e) => setSalaryMax(Number(e.target.value))}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              />
            </div>
          </div>

          {/* CV Association & Reminder Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                Select CV Version
              </label>
              <select
                value={cvId}
                onChange={(e) => setCvId(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              >
                <option value="">-- No CV Associated --</option>
                {cvs.map((cv) => (
                  <option key={cv.id} value={cv.id}>
                    {cv.fileName}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs flex items-center gap-1 font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5" />
                Reminder / Follow-Up Date
              </label>
              <input
                type="date"
                value={reminderDate}
                onChange={(e) => setReminderDate(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
              />
            </div>
          </div>

          {/* Tags Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
              Tags (Comma separated)
            </label>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="e.g. react, remote, high-priority"
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
            />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-1000 dark:text-zinc-400 uppercase tracking-wider">
              Notes / Job Description
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key requirements, benefits, follow-up contact details..."
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-sm font-semibold text-zinc-650 dark:text-zinc-300 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isMutating}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold shadow-md transition-colors"
          >
            {isMutating ? 'Saving...' : jobToEdit ? 'Save Changes' : 'Track Job'}
          </button>
        </div>
      </div>
    </div>
  );
}

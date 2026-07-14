'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../../../lib/axios';
import { Job, Tag } from '../../../types';
import { useJobStore } from '../../../store/jobStore';
import JobFormModal from '../../../components/jobs/job-form-modal';
import JobDetailModal from '../../../components/jobs/job-detail-modal';
import { formatDate } from '../../../lib/utils';
import {
  Briefcase,
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  MapPin,
  Calendar,
  X,
  Tags
} from 'lucide-react';

export default function JobsPage() {
  const { filters, setFilter, resetFilters } = useJobStore();
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  // Fetch Jobs list based on filters
  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ['jobs', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.status) params.append('status', filters.status);
      if (filters.jobType) params.append('jobType', filters.jobType);
      if (filters.location) params.append('location', filters.location);
      if (filters.source) params.append('source', filters.source);
      if (filters.tag) params.append('tag', filters.tag);

      const res = await axiosInstance.get(`/jobs?${params.toString()}`);
      return res.data.data;
    },
  });

  // Fetch all tags for filter dropdown
  const { data: tags = [] } = useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn: async () => {
      const res = await axiosInstance.get('/tags');
      return res.data.data;
    },
  });

  const handleOpenDetail = (id: string) => {
    setSelectedJobId(id);
    setDetailOpen(true);
  };

  const handleOpenEdit = (job: Job) => {
    setEditingJob(job);
    setDetailOpen(false);
    setFormOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingJob(null);
    setFormOpen(true);
  };

  const activeFiltersCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 font-sans tracking-tight">Job Applications</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Track and monitor your active applications.</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-md active:scale-[0.98] transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Track Job</span>
        </button>
      </div>

      {/* Advanced Filter Box */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            <Filter className="w-4 h-4 text-indigo-500" />
            <span>Search & Filters</span>
          </div>
          {activeFiltersCount > 0 && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400"
            >
              <X className="w-3.5 h-3.5" />
              Reset filters ({activeFiltersCount})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {/* Search Query */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Search company..."
              value={filters.search || ''}
              onChange={(e) => setFilter('search', e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
            />
          </div>

          {/* Status */}
          <select
            value={filters.status || ''}
            onChange={(e) => setFilter('status', e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
          >
            <option value="">All Statuses</option>
            {['Applied', 'Screening', 'Interview', 'Offer', 'Rejected', 'Ghosted'].map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          {/* Job Type */}
          <select
            value={filters.jobType || ''}
            onChange={(e) => setFilter('jobType', e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
          >
            <option value="">All Job Types</option>
            {['Full Time', 'Part Time', 'WFH', 'Intern', 'Management Trainee'].map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          {/* Location */}
          <input
            type="text"
            placeholder="City / Province..."
            value={filters.location || ''}
            onChange={(e) => setFilter('location', e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
          />

          {/* Source */}
          <input
            type="text"
            placeholder="Source (e.g. LinkedIn)..."
            value={filters.source || ''}
            onChange={(e) => setFilter('source', e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
          />

          {/* Tag */}
          <select
            value={filters.tag || ''}
            onChange={(e) => setFilter('tag', e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-200"
          >
            <option value="">All Tags</option>
            {tags.map(tag => (
              <option key={tag.id} value={tag.name}>{tag.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main List Area */}
      {isLoading ? (
        <div className="flex h-48 items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-zinc-500">Loading jobs...</p>
          </div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-12 text-center rounded-2xl space-y-4">
          <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 dark:text-zinc-500 rounded-full mx-auto">
            <Briefcase className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">No applications tracked yet</h3>
            <p className="text-xs text-zinc-450 dark:text-zinc-500">Start tracking your job search details in one unified portal.</p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
          >
            Track your first job
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800 border-b border-zinc-100 dark:border-zinc-800 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Company & Position</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Job Type</th>
                    <th className="px-6 py-4">Applied Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Tags</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm text-zinc-700 dark:text-zinc-300">
                  {jobs.map((job) => (
                    <tr
                      key={job.id}
                      className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="px-6 py-4.5">
                        <div className="font-semibold text-zinc-900 dark:text-zinc-200">{job.position}</div>
                        <div className="text-xs text-zinc-400">{job.companyName}</div>
                      </td>
                      <td className="px-6 py-4.5">
                        <div className="flex items-center gap-1 text-xs">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>{job.city}, {job.province}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className="text-xs font-medium px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                          {job.jobType}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 text-xs">
                        {formatDate(job.applicationDate)}
                      </td>
                      <td className="px-6 py-4.5">
                        <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-lg ${
                          job.status === 'Offer' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' :
                          job.status === 'Rejected' ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400' :
                          job.status === 'Ghosted' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' :
                          'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400'
                        }`}>
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-4.5">
                        <div className="flex flex-wrap gap-1 max-w-[180px]">
                          {job.jobTags.length === 0 ? (
                            <span className="text-[10px] text-zinc-400 italic">None</span>
                          ) : (
                            job.jobTags.map(jt => (
                              <span key={jt.id} className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400">
                                {jt.tag.name}
                              </span>
                            ))
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenDetail(job.id)}
                            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
                            title="View Timeline & Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(job)}
                            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors"
                            title="Edit details"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Grid Cards View */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
            {jobs.map((job) => (
              <div
                key={job.id}
                onClick={() => handleOpenDetail(job.id)}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl shadow-sm hover:shadow-md cursor-pointer transition-shadow space-y-4"
              >
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-50 leading-tight">{job.position}</h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{job.companyName}</p>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 text-[10px] font-semibold rounded-lg shrink-0 ${
                    job.status === 'Offer' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-450' :
                    job.status === 'Rejected' ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-455' :
                    job.status === 'Ghosted' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' :
                    'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400'
                  }`}>
                    {job.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-zinc-500">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                    <span className="truncate">{job.city}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{formatDate(job.applicationDate)}</span>
                  </div>
                </div>

                {job.jobTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    {job.jobTags.map(jt => (
                      <span key={jt.id} className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-350">
                        {jt.tag.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Modal dialogs */}
      <JobFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        jobToEdit={editingJob}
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

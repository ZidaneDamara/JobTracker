'use client';

import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../../../lib/axios';
import { DashboardData, Job } from '../../../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { Briefcase, CheckCircle, XCircle, Percent, AlertTriangle, ArrowRight, Bell } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '../../../lib/utils';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#ef4444', '#71717a'];

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch Dashboard Stats
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardData>({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const res = await axiosInstance.get('/dashboard');
      return res.data.data;
    },
  });

  // Fetch Jobs to check for reminders
  const { data: jobs = [], isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ['jobs'],
    queryFn: async () => {
      const res = await axiosInstance.get('/jobs');
      return res.data.data;
    },
  });

  // Filter overdue reminders
  const overdueReminders = jobs.filter((job) => {
    if (!job.reminderDate) return false;
    const isOverdue = new Date(job.reminderDate) < new Date();
    const isInactive = ['Offer', 'Rejected', 'Ghosted'].includes(job.status);
    return isOverdue && !isInactive;
  });

  const isLoading = statsLoading || jobsLoading;

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-zinc-1000 dark:text-zinc-400">Analyzing metrics...</p>
        </div>
      </div>
    );
  }

  const summary = stats?.summary || { totalApplications: 0, totalAccepted: 0, totalRejected: 0, conversionRate: 0 };
  const monthlyData = stats?.applicationsPerMonth || [];
  const statusData = stats?.statusDistribution || [];
  const sourceData = stats?.sourceDistribution || [];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative p-6 md:p-8 bg-gradient-to-r from-indigo-600 to-violet-650 rounded-2xl text-white overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full filter blur-2xl -z-10 translate-x-20 -translate-y-10" />
        <h2 className="text-xl md:text-2xl font-bold font-sans tracking-tight mb-2">Welcome Back to your Career Hub!</h2>
        <p className="text-sm text-white/95 max-w-xl leading-relaxed">
          Here's a breakdown of your application volumes, interview success rates, and action items. Keep tracking and keep growing.
        </p>
      </div>

      {/* Overdue Reminders Notification Box */}
      {overdueReminders.length > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/50 rounded-2xl flex items-start gap-3.5 animate-in slide-in-from-top duration-300">
          <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 animate-bounce" />
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-sm text-amber-900 dark:text-amber-300">Follow-Up Reminders ({overdueReminders.length})</h4>
            <div className="mt-2 space-y-1.5">
              {overdueReminders.slice(0, 3).map((job) => (
                <div key={job.id} className="flex items-center justify-between text-xs text-amber-900 dark:text-amber-400/90 gap-4">
                  <span className="truncate">
                    Follow up with <strong>{job.companyName}</strong> for <strong>{job.position}</strong>
                  </span>
                  <span className="shrink-0 font-medium whitespace-nowrap bg-amber-100 dark:bg-amber-950 px-2 py-0.5 rounded">
                    Due {formatDate(job.reminderDate!)}
                  </span>
                </div>
              ))}
              {overdueReminders.length > 3 && (
                <p className="text-[11px] text-amber-600 dark:text-amber-500 font-semibold italic">
                  + {overdueReminders.length - 3} more items require attention.
                </p>
              )}
            </div>
          </div>
          <Link
            href="/jobs"
            className="flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 shrink-0 self-center"
          >
            <span>Resolve</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Card 1 */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Total Tracks</p>
            <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">{summary.totalApplications}</h3>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Total Offers</p>
            <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">{summary.totalAccepted}</h3>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950 flex items-center justify-center text-rose-600 dark:text-rose-455 shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Rejected</p>
            <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">{summary.totalRejected}</h3>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Conversion</p>
            <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">{summary.conversionRate}%</h3>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      {mounted && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1 - Monthly Applications */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm lg:col-span-2 space-y-4">
            <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Applications Volume Trend</h3>
            <div className="h-72 w-full text-xs">
              {monthlyData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-zinc-400">
                  No monthly trends data available yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <XAxis dataKey="name" stroke="#a1a1aa" fontSize={11} tickLine={false} />
                    <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} />
                    <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]}>
                      {monthlyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="#6366f1" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Chart 2 - Status Distribution */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Status Breakdown</h3>
            <div className="h-72 w-full text-xs flex flex-col justify-between">
              {statusData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-zinc-400">
                  No status data available yet.
                </div>
              ) : (
                <>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={3}
                        >
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 mt-2">
                    {statusData.map((entry, index) => (
                      <div key={entry.name} className="flex items-center gap-1.5 text-[11px] text-zinc-1000 dark:text-zinc-400">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span>{entry.name} ({entry.value})</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Row 3 - Job Source Distribution & Stats */}
      {mounted && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Top Acquisition Sources</h3>
            <div className="h-64 text-xs">
              {sourceData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-zinc-400">
                  No source data available.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sourceData} layout="vertical">
                    <XAxis type="number" stroke="#a1a1aa" fontSize={11} tickLine={false} />
                    <YAxis dataKey="name" type="category" stroke="#a1a1aa" fontSize={11} tickLine={false} width={80} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#818cf8" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200 mb-1">Career Goal Focus</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Aim for a 20%+ Conversion rate by tailoring your CV to match the descriptions on targeted applications.
              </p>
            </div>
            
            <div className="my-6 space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-zinc-650 dark:text-zinc-350">Offer Rate Conversion Target</span>
                  <span>{summary.conversionRate}% / 20%</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((summary.conversionRate / 20) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-zinc-650 dark:text-zinc-350">Application Response Volume</span>
                  <span>{jobs.length} / 50 Tracks</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((jobs.length / 50) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
              <span>Goal milestone updates automatically as you log new Offers.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

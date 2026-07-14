'use client';

import React from 'react';
import { useAuthStore } from '../../../store/authStore';
import { useUIStore } from '../../../store/uiStore';
import { useToast } from '../../../store/toastStore';
import { Sun, Moon, Sparkles, User, Mail, Database, ShieldCheck } from 'lucide-react';
import { formatDate } from '../../../lib/utils';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const { theme, setTheme } = useUIStore();
  const { success } = useToast();

  const handleThemeChange = (mode: 'light' | 'dark') => {
    setTheme(mode);
    success('Theme Preference Saved', `Interface converted to ${mode} mode.`);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-sans tracking-tight">Configuration Settings</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Manage your system configurations and profile information.</p>
      </div>

      {/* Profile Details Block */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
        <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200 border-b border-zinc-100 dark:border-zinc-800 pb-3">User Profile</h3>
        
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold border border-indigo-200/20 dark:border-indigo-900/30 shrink-0">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-200 leading-snug">{user?.name || 'User'}</h4>
              <p className="text-xs text-zinc-400 dark:text-zinc-500">{user?.email || 'user@example.com'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Full Name</span>
              <div className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-350 py-2 px-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200/40 dark:border-zinc-800">
                <User className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>{user?.name || 'Loading name...'}</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Email Address</span>
              <div className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-350 py-2 px-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200/40 dark:border-zinc-800">
                <Mail className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>{user?.email || 'Loading email...'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Theme Preference Block */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
        <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200 border-b border-zinc-100 dark:border-zinc-800 pb-3">Appearance Preference</h3>
        
        <div className="space-y-3">
          <p className="text-xs text-zinc-500">Select your active layout colors theme settings. Preferences automatically persist locally.</p>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleThemeChange('light')}
              className={`p-4 border rounded-xl flex flex-col items-center gap-3 transition-all hover:bg-zinc-50 dark:hover:bg-zinc-800/20 ${
                theme === 'light'
                  ? 'border-indigo-500 bg-indigo-50/10 text-indigo-600 dark:border-indigo-400 dark:bg-indigo-950/10 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
              }`}
            >
              <Sun className="w-6 h-6 shrink-0" />
              <span className="text-xs font-bold">Light Theme</span>
            </button>

            <button
              onClick={() => handleThemeChange('dark')}
              className={`p-4 border rounded-xl flex flex-col items-center gap-3 transition-all hover:bg-zinc-50 dark:hover:bg-zinc-800/20 ${
                theme === 'dark'
                  ? 'border-indigo-500 bg-indigo-50/10 text-indigo-600 dark:border-indigo-400 dark:bg-indigo-950/10 dark:text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
              }`}
            >
              <Moon className="w-6 h-6 shrink-0" />
              <span className="text-xs font-bold">Dark Theme</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tech details */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Workspace Diagnostics</h3>
        
        <div className="space-y-2 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Secure JWT Token Session Active (exp: 7 days)</span>
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>PostgreSQL Database Core (Prisma client generated)</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 animate-pulse" />
            <span>Frontend Client: Next.js + React + Tailwind + Zustand</span>
          </div>
        </div>
      </div>
    </div>
  );
}

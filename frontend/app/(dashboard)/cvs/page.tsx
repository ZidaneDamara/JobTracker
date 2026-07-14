'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance, { API_BASE_URL } from '../../../lib/axios';
import { CV } from '../../../types';
import { useToast } from '../../../store/toastStore';
import { FileText, Upload, Calendar, Download, Eye, FileUp, Sparkles } from 'lucide-react';
import { formatDate } from '../../../lib/utils';

export default function CVPage() {
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();
  
  const [selectedCv, setSelectedCv] = useState<CV | null>(null);
  const [file, setFile] = useState<File | null>(null);

  // Fetch CVs list
  const { data: cvs = [], isLoading } = useQuery<CV[]>({
    queryKey: ['cvs'],
    queryFn: async () => {
      const res = await axiosInstance.get('/cv');
      return res.data.data;
    },
  });

  // CV Upload Mutation
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      return axiosInstance.post('/cv/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['cvs'] });
      success('CV Uploaded', 'New CV version is now ready to link to jobs.');
      setFile(null);
      // Auto select the new CV
      setSelectedCv(res.data.data);
    },
    onError: (err: any) => {
      toastError('Upload Failed', err.response?.data?.message || 'Please upload a valid PDF.');
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        toastError('Invalid File', 'Only PDF files are supported for CV uploads.');
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('cv', file);
    uploadMutation.mutate(formData);
  };

  const getFullFileUrl = (url: string) => {
    return `${API_BASE_URL.replace('/api', '')}${url}`;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 font-sans tracking-tight">Resume (CV) Manager</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Upload and manage different tailored versions of your CV.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        
        {/* Left Side: Upload & List (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Upload Form Box */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Upload New Version</h3>
            
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div className="border-2 border-dashed border-zinc-300 dark:border-zinc-800 hover:border-indigo-500/50 dark:hover:border-indigo-400/50 rounded-xl p-6 text-center cursor-pointer transition-colors relative">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center gap-2">
                  <FileUp className="w-8 h-8 text-zinc-400 dark:text-zinc-500" />
                  {file ? (
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 truncate max-w-xs">{file.name}</p>
                  ) : (
                    <>
                      <p className="text-xs font-semibold text-zinc-650 dark:text-zinc-300">Click to upload or drag PDF</p>
                      <p className="text-[10px] text-zinc-400">PDF documents only (Max. 10MB)</p>
                    </>
                  )}
                </div>
              </div>

              {file && (
                <button
                  type="submit"
                  disabled={uploadMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>{uploadMutation.isPending ? 'Uploading...' : 'Upload CV'}</span>
                </button>
              )}
            </form>
          </div>

          {/* CV Lists */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">CV Repository ({cvs.length})</h3>
            
            {isLoading ? (
              <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-zinc-400">
                <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <span>Loading files...</span>
              </div>
            ) : cvs.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-400 dark:text-zinc-1000 italic border border-dashed border-zinc-300 dark:border-zinc-800 rounded-xl p-4">
                No CV versions uploaded yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {cvs.map((cv) => {
                  const isCurrentSelected = selectedCv?.id === cv.id;
                  return (
                    <div
                      key={cv.id}
                      onClick={() => setSelectedCv(cv)}
                      className={`p-3.5 border rounded-xl flex items-center justify-between gap-4 cursor-pointer transition-all hover:bg-zinc-50 dark:hover:bg-zinc-800/40 ${
                        isCurrentSelected
                          ? 'border-indigo-500 bg-indigo-50/20 dark:border-indigo-400 dark:bg-indigo-950/10'
                          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate text-zinc-900 dark:text-zinc-200 leading-snug">{cv.fileName}</p>
                          <div className="flex items-center gap-1.5 text-[9px] text-zinc-400 mt-0.5">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDate(cv.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCv(cv);
                          }}
                          className="p-1 rounded-md text-zinc-400 hover:text-indigo-600 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          title="Preview CV"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <a
                          href={getFullFileUrl(cv.fileUrl)}
                          download={cv.fileName}
                          onClick={(e) => e.stopPropagation()}
                          className="p-1 rounded-md text-zinc-400 hover:text-emerald-600 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Interactive PDF Preview (3 cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm flex flex-col min-h-[580px]">
          <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex items-center justify-between shrink-0">
            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">CV Document Viewer</h3>
            {selectedCv && (
              <span className="text-xs text-zinc-400 truncate max-w-xs">{selectedCv.fileName}</span>
            )}
          </div>

          <div className="flex-1 bg-zinc-100 dark:bg-zinc-950 flex items-center justify-center p-4">
            {selectedCv ? (
              <iframe
                src={`${getFullFileUrl(selectedCv.fileUrl)}#toolbar=0&navpanes=0`}
                className="w-full h-full min-h-[480px] rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white"
                title="CV PDF Previewer"
              />
            ) : (
              <div className="text-center p-8 space-y-3 text-zinc-400 dark:text-zinc-1000 max-w-sm">
                <Sparkles className="w-10 h-10 mx-auto text-zinc-350 dark:text-zinc-700 animate-pulse" />
                <p className="text-sm font-bold">Select a CV from the repository list to launch the document viewer</p>
                <p className="text-xs">Once loaded, you can preview the formatting inline prior to job attachments.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

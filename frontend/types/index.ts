export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  userId: string;
}

export interface JobTag {
  id: string;
  jobId: string;
  tagId: string;
  tag: Tag;
}

export interface CV {
  id: string;
  userId: string;
  fileUrl: string;
  fileName: string;
  createdAt: string;
}

export interface JobStage {
  id: string;
  jobId: string;
  stageName: string;
  date: string;
  notes?: string;
  createdAt: string;
}

export interface Job {
  id: string;
  userId: string;
  companyName: string;
  position: string;
  province: string;
  city: string;
  jobType: 'Part Time' | 'Full Time' | 'WFH' | 'Intern' | 'Management Trainee';
  applicationDate: string;
  status: string;
  source: string;
  applyBy: 'Gform' | 'LinkedIn' | 'Gmail' | 'Jobstreet' | 'Careers Portal' | 'Kalibr' | 'Magenta';
  salaryMin: number;
  salaryMax: number;
  notes?: string;
  reminderDate?: string | null;
  cvId?: string | null;
  cv?: CV | null;
  createdAt: string;
  updatedAt: string;
  stages: JobStage[];
  jobTags: JobTag[];
}

export interface Todo {
  id: string;
  userId: string;
  title: string;
  isCompleted: boolean;
  dueDate?: string | null;
  createdAt: string;
}

export interface DashboardSummary {
  totalApplications: number;
  totalAccepted: number;
  totalRejected: number;
  conversionRate: number;
}

export interface DashboardData {
  summary: DashboardSummary;
  applicationsPerMonth: { name: string; count: number }[];
  statusDistribution: { name: string; value: number }[];
  sourceDistribution: { name: string; value: number }[];
}

export interface JobFilters {
  status?: string;
  jobType?: string;
  location?: string;
  source?: string;
  tag?: string;
  search?: string;
}

const { z } = require('zod');

const jobCreateSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  position: z.string().min(1, 'Position is required'),
  province: z.string().min(1, 'Province is required'),
  city: z.string().min(1, 'City is required'),
  jobType: z.enum(['Part Time', 'Full Time', 'WFH', 'Intern', 'Management Trainee']),
  applicationDate: z.string().or(z.date()),
  status: z.string().min(1, 'Status is required'),
  source: z.string().min(1, 'Source is required'),
  applyBy: z.enum(['Gform', 'LinkedIn', 'Gmail', 'Jobstreet', 'Careers Portal', 'Kalibr', 'Magenta']),
  salaryMin: z.number().int().min(0),
  salaryMax: z.number().int().min(0),
  notes: z.string().optional().nullable(),
  tags: z.array(z.string()).optional(),
  cvId: z.string().uuid().optional().nullable(),
  reminderDate: z.string().or(z.date()).optional().nullable(),
});

const jobUpdateSchema = jobCreateSchema.partial();

const stageCreateSchema = z.object({
  stageName: z.enum(['CV Screening', 'HR Interview', 'User Interview', 'Technical Test', 'Offer', 'Rejected', 'Ghosted']),
  date: z.string().or(z.date()),
  notes: z.string().optional().nullable(),
});

module.exports = {
  jobCreateSchema,
  jobUpdateSchema,
  stageCreateSchema,
};

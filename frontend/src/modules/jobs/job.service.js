const prisma = require('../../config/db');

const getJobs = async (userId, filters = {}) => {
  const { status, jobType, location, source, tag, search } = filters;

  const whereClause = {
    userId,
  };

  // Filter by Status
  if (status) {
    whereClause.status = status;
  }

  // Filter by Job Type
  if (jobType) {
    whereClause.jobType = jobType;
  }

  // Filter by Location (matches either Province or City)
  if (location) {
    whereClause.OR = [
      { province: { contains: location, mode: 'insensitive' } },
      { city: { contains: location, mode: 'insensitive' } },
    ];
  }

  // Filter by Source
  if (source) {
    whereClause.source = source;
  }

  // Filter by Tag name
  if (tag) {
    whereClause.jobTags = {
      some: {
        tag: {
          name: {
            equals: tag.toLowerCase(),
          },
        },
      },
    };
  }

  // Search by Company or Position
  if (search) {
    const searchCondition = {
      OR: [
        { companyName: { contains: search, mode: 'insensitive' } },
        { position: { contains: search, mode: 'insensitive' } },
      ],
    };
    if (whereClause.OR) {
      // Combine with existing location OR condition if any
      whereClause.AND = [
        { OR: whereClause.OR },
        searchCondition,
      ];
      delete whereClause.OR;
    } else {
      whereClause.OR = searchCondition.OR;
    }
  }

  return prisma.job.findMany({
    where: whereClause,
    include: {
      stages: {
        orderBy: { date: 'asc' },
      },
      jobTags: {
        include: {
          tag: true,
        },
      },
      cv: true,
    },
    orderBy: { createdAt: 'desc' },
  });
};

const createJob = async (userId, data) => {
  const {
    companyName,
    position,
    province,
    city,
    jobType,
    applicationDate,
    status,
    source,
    applyBy,
    salaryMin,
    salaryMax,
    notes,
    tags = [],
    cvId,
    reminderDate,
  } = data;

  // Process Tags
  const tagConnectors = [];
  for (const tagName of tags) {
    const normalized = tagName.trim().toLowerCase();
    let tag = await prisma.tag.findFirst({
      where: { userId, name: normalized },
    });
    if (!tag) {
      tag = await prisma.tag.create({
        data: { userId, name: normalized },
      });
    }
    tagConnectors.push({ tagId: tag.id });
  }

  const job = await prisma.job.create({
    data: {
      userId,
      companyName,
      position,
      province,
      city,
      jobType,
      applicationDate: new Date(applicationDate),
      status,
      source,
      applyBy,
      salaryMin: Number(salaryMin),
      salaryMax: Number(salaryMax),
      notes,
      reminderDate: reminderDate ? new Date(reminderDate) : null,
      cvId: cvId || null,
      jobTags: {
        create: tagConnectors,
      },
      // Automatically add initial stage to timeline
      stages: {
        create: {
          stageName: status,
          date: new Date(applicationDate),
          notes: 'Initial application stage log.',
        },
      },
    },
    include: {
      stages: true,
      jobTags: {
        include: {
          tag: true,
        },
      },
      cv: true,
    },
  });

  return job;
};

const updateJob = async (userId, id, data) => {
  const existingJob = await prisma.job.findFirst({
    where: { id, userId },
  });

  if (!existingJob) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  const {
    companyName,
    position,
    province,
    city,
    jobType,
    applicationDate,
    status,
    source,
    applyBy,
    salaryMin,
    salaryMax,
    notes,
    tags,
    cvId,
    reminderDate,
  } = data;

  const updateData = {};
  if (companyName !== undefined) updateData.companyName = companyName;
  if (position !== undefined) updateData.position = position;
  if (province !== undefined) updateData.province = province;
  if (city !== undefined) updateData.city = city;
  if (jobType !== undefined) updateData.jobType = jobType;
  if (applicationDate !== undefined) updateData.applicationDate = new Date(applicationDate);
  if (status !== undefined) updateData.status = status;
  if (source !== undefined) updateData.source = source;
  if (applyBy !== undefined) updateData.applyBy = applyBy;
  if (salaryMin !== undefined) updateData.salaryMin = Number(salaryMin);
  if (salaryMax !== undefined) updateData.salaryMax = Number(salaryMax);
  if (notes !== undefined) updateData.notes = notes;
  if (cvId !== undefined) updateData.cvId = cvId || null;
  if (reminderDate !== undefined) updateData.reminderDate = reminderDate ? new Date(reminderDate) : null;

  // Process status update: if status is updated, add a new stage log automatically if it is different
  if (status && status !== existingJob.status) {
    await prisma.jobStage.create({
      data: {
        jobId: id,
        stageName: status,
        date: new Date(),
        notes: `Status updated to ${status}.`,
      },
    });
  }

  // Handle Tags if provided
  if (tags !== undefined) {
    // Delete existing links
    await prisma.jobTag.deleteMany({
      where: { jobId: id },
    });

    const tagConnectors = [];
    for (const tagName of tags) {
      const normalized = tagName.trim().toLowerCase();
      let tag = await prisma.tag.findFirst({
        where: { userId, name: normalized },
      });
      if (!tag) {
        tag = await prisma.tag.create({
          data: { userId, name: normalized },
        });
      }
      tagConnectors.push({ tagId: tag.id });
    }

    updateData.jobTags = {
      create: tagConnectors,
    };
  }

  return prisma.job.update({
    where: { id },
    data: updateData,
    include: {
      stages: {
        orderBy: { date: 'asc' },
      },
      jobTags: {
        include: {
          tag: true,
        },
      },
      cv: true,
    },
  });
};

const deleteJob = async (userId, id) => {
  const existingJob = await prisma.job.findFirst({
    where: { id, userId },
  });

  if (!existingJob) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  return prisma.job.delete({
    where: { id },
  });
};

// --- Job Stages Functions ---

const addJobStage = async (userId, jobId, { stageName, date, notes }) => {
  const existingJob = await prisma.job.findFirst({
    where: { id: jobId, userId },
  });

  if (!existingJob) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  const stage = await prisma.jobStage.create({
    data: {
      jobId,
      stageName,
      date: new Date(date),
      notes,
    },
  });

  // Automatically update the parent Job status
  await prisma.job.update({
    where: { id: jobId },
    data: { status: stageName },
  });

  return stage;
};

const getJobStages = async (userId, jobId) => {
  const existingJob = await prisma.job.findFirst({
    where: { id: jobId, userId },
  });

  if (!existingJob) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  return prisma.jobStage.findMany({
    where: { jobId },
    orderBy: { date: 'asc' },
  });
};

module.exports = {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  addJobStage,
  getJobStages,
};

const prisma = require('../../config/db');

const getDashboardStats = async (userId) => {
  const jobs = await prisma.job.findMany({
    where: { userId },
  });

  const totalApplications = jobs.length;
  const totalAccepted = jobs.filter((j) => j.status.toLowerCase() === 'offer').length;
  const totalRejected = jobs.filter((j) => j.status.toLowerCase() === 'rejected').length;
  const conversionRate = totalApplications > 0 ? (totalAccepted / totalApplications) * 100 : 0;

  // --- Monthly Applications Trend ---
  // We want to return the last 6-12 months. Let's group by Month.
  const months = {};
  jobs.forEach((job) => {
    const date = new Date(job.applicationDate);
    const year = date.getFullYear();
    const month = date.toLocaleString('default', { month: 'short' });
    const key = `${month} ${year}`;
    const sortKey = `${year}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    if (!months[key]) {
      months[key] = { name: key, count: 0, sortKey };
    }
    months[key].count += 1;
  });

  const applicationsPerMonth = Object.values(months)
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map(({ name, count }) => ({ name, count }));

  // --- Status Distribution ---
  const statuses = {};
  jobs.forEach((job) => {
    const status = job.status;
    if (!statuses[status]) {
      statuses[status] = 0;
    }
    statuses[status] += 1;
  });

  const statusDistribution = Object.entries(statuses).map(([name, value]) => ({
    name,
    value,
  }));

  // --- Job Source Distribution ---
  const sources = {};
  jobs.forEach((job) => {
    const source = job.source;
    if (!sources[source]) {
      sources[source] = 0;
    }
    sources[source] += 1;
  });

  const sourceDistribution = Object.entries(sources).map(([name, value]) => ({
    name,
    value,
  }));

  return {
    summary: {
      totalApplications,
      totalAccepted,
      totalRejected,
      conversionRate: Math.round(conversionRate * 10) / 10, // Round to 1 decimal place
    },
    applicationsPerMonth,
    statusDistribution,
    sourceDistribution,
  };
};

module.exports = {
  getDashboardStats,
};

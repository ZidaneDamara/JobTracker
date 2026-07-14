const prisma = require('../../config/db');

const getCVs = async (userId) => {
  return prisma.cV.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
};

const createCV = async (userId, { fileUrl, fileName }) => {
  return prisma.cV.create({
    data: {
      userId,
      fileUrl,
      fileName,
    },
  });
};

module.exports = {
  getCVs,
  createCV,
};

const prisma = require('../../config/db');

const getTags = async (userId) => {
  return prisma.tag.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
  });
};

const createTag = async (userId, { name }) => {
  const normalizedName = name.trim().toLowerCase();

  // Find or create
  const existing = await prisma.tag.findFirst({
    where: {
      userId,
      name: {
        equals: normalizedName,
        mode: 'insensitive',
      },
    },
  });

  if (existing) {
    return existing;
  }

  return prisma.tag.create({
    data: {
      userId,
      name: normalizedName,
    },
  });
};

module.exports = {
  getTags,
  createTag,
};

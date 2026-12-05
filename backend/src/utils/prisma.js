const { PrismaClient } = require("@prisma/client");

// Reuse a single PrismaClient instance across the app (best practice —
// avoids exhausting DB connections in dev with hot reloads).
const prisma = new PrismaClient();

module.exports = prisma;

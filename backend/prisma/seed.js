// Seeds a demo user + default categories so the app is instantly explorable.
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: "Food & Dining", icon: "utensils", color: "#f97316" },
  { name: "Transport", icon: "car", color: "#3b82f6" },
  { name: "Shopping", icon: "shopping-bag", color: "#ec4899" },
  { name: "Bills & Utilities", icon: "receipt", color: "#ef4444" },
  { name: "Entertainment", icon: "film", color: "#8b5cf6" },
  { name: "Health", icon: "heart-pulse", color: "#10b981" },
  { name: "Travel", icon: "plane", color: "#06b6d4" },
  { name: "Other", icon: "tag", color: "#6b7280" },
];

async function main() {
  const passwordHash = await bcrypt.hash("demo1234", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@expensetracker.dev" },
    update: {},
    create: {
      email: "demo@expensetracker.dev",
      password: passwordHash,
      name: "Demo User",
    },
  });

  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { userId_name: { userId: user.id, name: cat.name } },
      update: {},
      create: { ...cat, userId: user.id },
    });
  }

  console.log("Seed complete. Demo login: demo@expensetracker.dev / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

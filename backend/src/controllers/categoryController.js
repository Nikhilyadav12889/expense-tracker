const prisma = require("../utils/prisma");

async function listCategories(req, res) {
  const categories = await prisma.category.findMany({
    where: { userId: req.userId },
    orderBy: { name: "asc" },
  });
  res.json(categories);
}

async function createCategory(req, res) {
  try {
    const { name, icon, color } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });

    const category = await prisma.category.create({
      data: { name, icon: icon || "tag", color: color || "#6366f1", userId: req.userId },
    });
    res.status(201).json(category);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ error: "A category with this name already exists" });
    }
    console.error(err);
    res.status(500).json({ error: "Failed to create category" });
  }
}

async function deleteCategory(req, res) {
  const id = Number(req.params.id);
  const category = await prisma.category.findFirst({ where: { id, userId: req.userId } });
  if (!category) return res.status(404).json({ error: "Category not found" });

  await prisma.category.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listCategories, createCategory, deleteCategory };

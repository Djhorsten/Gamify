import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [{ slug: "action", name: "Action", color: "b8433f" }];

function image(color: string, title: string) {
  return `https://placehold.co/600x400/${color}/ffffff?text=${encodeURIComponent(title)}`;
}

const productsByCategory: Record<
  string,
  { name: string; description: string; price: number; stock: number }[]
> = {
  action: [
    {
      name: "Test Product",
      description: "A single basic test product.",
      price: 9.99,
      stock: 10,
    },
  ],
};

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function main() {
  console.log("Seeding database...");

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  for (const category of categories) {
    const created = await prisma.category.create({
      data: { slug: category.slug, name: category.name },
    });

    const products = productsByCategory[category.slug];
    for (const product of products) {
      await prisma.product.create({
        data: {
          name: product.name,
          slug: slugify(product.name),
          description: product.description,
          price: product.price,
          stock: product.stock,
          image: image(category.color, product.name),
          categoryId: created.id,
        },
      });
    }
  }

  await prisma.user.create({
    data: {
      name: "Demo Speler",
      email: "demo@example.com",
      password: "demo1234",
      address: "demostreet 1",
      postalCode: "1234 AB",
      city: "s-Hertogenbosch",
    },
  });

  console.log("Seeding klaar. Demo-account: demo@example.com / demo1234");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

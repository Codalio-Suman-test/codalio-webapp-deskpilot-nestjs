"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seed = seed;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function seed() {
    console.log('Seeding Category...');
    await prisma.category.upsert({
        where: { id: 1 },
        update: {},
        create: {
            id: 1,
            organizationId: 1,
            name: "Sample Name 1",
            slug: "Sample Slug 1",
            description: "Sample Description content for row 1.",
            is_active: true,
        },
    });
    await prisma.category.upsert({
        where: { id: 2 },
        update: {},
        create: {
            id: 2,
            organizationId: 1,
            name: "Sample Name 2",
            slug: "Sample Slug 2",
            description: "Sample Description content for row 2.",
            is_active: true,
        },
    });
    await prisma.category.upsert({
        where: { id: 3 },
        update: {},
        create: {
            id: 3,
            organizationId: 1,
            name: "Sample Name 3",
            slug: "Sample Slug 3",
            description: "Sample Description content for row 3.",
            is_active: true,
        },
    });
    console.log('✓ Category seeded (3 rows)');
}
if (require.main === module) {
    seed()
        .catch(console.error)
        .finally(() => prisma.$disconnect());
}
//# sourceMappingURL=CategorySeeder.js.map
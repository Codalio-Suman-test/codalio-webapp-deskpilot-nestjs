"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seed = seed;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function seed() {
    console.log('Seeding DatabaseJob...');
    await prisma.databaseJob.upsert({
        where: { id: 1 },
        update: {},
        create: {
            id: 1,
            organizationId: 1,
            queue: "default",
            payload: "Sample Payload content for row 1.",
            attempts: 0,
            reserved_at: 10,
            available_at: 10,
            created_at_epoch: 10,
        },
    });
    await prisma.databaseJob.upsert({
        where: { id: 2 },
        update: {},
        create: {
            id: 2,
            organizationId: 1,
            queue: "default",
            payload: "Sample Payload content for row 2.",
            attempts: 0,
            reserved_at: 20,
            available_at: 20,
            created_at_epoch: 20,
        },
    });
    await prisma.databaseJob.upsert({
        where: { id: 3 },
        update: {},
        create: {
            id: 3,
            organizationId: 1,
            queue: "default",
            payload: "Sample Payload content for row 3.",
            attempts: 0,
            reserved_at: 30,
            available_at: 30,
            created_at_epoch: 30,
        },
    });
    console.log('✓ DatabaseJob seeded (3 rows)');
}
if (require.main === module) {
    seed()
        .catch(console.error)
        .finally(() => prisma.$disconnect());
}
//# sourceMappingURL=DatabaseJobSeeder.js.map
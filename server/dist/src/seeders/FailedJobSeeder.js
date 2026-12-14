"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seed = seed;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function seed() {
    console.log('Seeding FailedJob...');
    await prisma.failedJob.upsert({
        where: { id: 1 },
        update: {},
        create: {
            id: 1,
            organizationId: 1,
            uuid: "Sample Uuid 1",
            connection: "database",
            queue: "default",
            payload: "Sample Payload content for row 1.",
            exception: "Sample Exception content for row 1.",
            failed_at: "2024-01-01T00:00:00.000Z",
        },
    });
    await prisma.failedJob.upsert({
        where: { id: 2 },
        update: {},
        create: {
            id: 2,
            organizationId: 1,
            uuid: "Sample Uuid 2",
            connection: "database",
            queue: "default",
            payload: "Sample Payload content for row 2.",
            exception: "Sample Exception content for row 2.",
            failed_at: "2024-02-01T00:00:00.000Z",
        },
    });
    await prisma.failedJob.upsert({
        where: { id: 3 },
        update: {},
        create: {
            id: 3,
            organizationId: 1,
            uuid: "Sample Uuid 3",
            connection: "database",
            queue: "default",
            payload: "Sample Payload content for row 3.",
            exception: "Sample Exception content for row 3.",
            failed_at: "2024-03-01T00:00:00.000Z",
        },
    });
    console.log('✓ FailedJob seeded (3 rows)');
}
if (require.main === module) {
    seed()
        .catch(console.error)
        .finally(() => prisma.$disconnect());
}
//# sourceMappingURL=FailedJobSeeder.js.map
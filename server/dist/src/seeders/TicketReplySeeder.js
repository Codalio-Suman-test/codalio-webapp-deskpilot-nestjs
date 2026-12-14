"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seed = seed;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function seed() {
    console.log('Seeding TicketReply...');
    await prisma.ticketReply.upsert({
        where: { id: 1 },
        update: {},
        create: {
            id: 1,
            ticket_id: 10,
            user_id: 10,
            content: "Sample Content content for row 1.",
            is_internal_note: false,
        },
    });
    await prisma.ticketReply.upsert({
        where: { id: 2 },
        update: {},
        create: {
            id: 2,
            ticket_id: 20,
            user_id: 20,
            content: "Sample Content content for row 2.",
            is_internal_note: false,
        },
    });
    await prisma.ticketReply.upsert({
        where: { id: 3 },
        update: {},
        create: {
            id: 3,
            ticket_id: 30,
            user_id: 30,
            content: "Sample Content content for row 3.",
            is_internal_note: false,
        },
    });
    console.log('✓ TicketReply seeded (3 rows)');
}
if (require.main === module) {
    seed()
        .catch(console.error)
        .finally(() => prisma.$disconnect());
}
//# sourceMappingURL=TicketReplySeeder.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seed = seed;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function seed() {
    console.log('Seeding Ticket...');
    await prisma.ticket.upsert({
        where: { id: 1 },
        update: {},
        create: {
            id: 1,
            organizationId: 1,
            user_id: 10,
            agent_id: 10,
            category_id: 10,
            subject: "Sample Subject 1",
            description: "Sample Description content for row 1.",
            priority: "medium",
            status: "open",
            ai_draft_status: "pending",
            ai_draft_content: "Sample Ai Draft Content content for row 1.",
            ai_draft_error: "Sample Ai Draft Error content for row 1.",
            ai_suggested_category: "Sample Ai Suggested Category 1",
            resolved_at: "2024-01-01T00:00:00.000Z",
            closed_at: "2024-01-01T00:00:00.000Z",
        },
    });
    await prisma.ticket.upsert({
        where: { id: 2 },
        update: {},
        create: {
            id: 2,
            organizationId: 1,
            user_id: 20,
            agent_id: 20,
            category_id: 20,
            subject: "Sample Subject 2",
            description: "Sample Description content for row 2.",
            priority: "medium",
            status: "open",
            ai_draft_status: "pending",
            ai_draft_content: "Sample Ai Draft Content content for row 2.",
            ai_draft_error: "Sample Ai Draft Error content for row 2.",
            ai_suggested_category: "Sample Ai Suggested Category 2",
            resolved_at: "2024-02-01T00:00:00.000Z",
            closed_at: "2024-02-01T00:00:00.000Z",
        },
    });
    await prisma.ticket.upsert({
        where: { id: 3 },
        update: {},
        create: {
            id: 3,
            organizationId: 1,
            user_id: 30,
            agent_id: 30,
            category_id: 30,
            subject: "Sample Subject 3",
            description: "Sample Description content for row 3.",
            priority: "medium",
            status: "open",
            ai_draft_status: "pending",
            ai_draft_content: "Sample Ai Draft Content content for row 3.",
            ai_draft_error: "Sample Ai Draft Error content for row 3.",
            ai_suggested_category: "Sample Ai Suggested Category 3",
            resolved_at: "2024-03-01T00:00:00.000Z",
            closed_at: "2024-03-01T00:00:00.000Z",
        },
    });
    console.log('✓ Ticket seeded (3 rows)');
}
if (require.main === module) {
    seed()
        .catch(console.error)
        .finally(() => prisma.$disconnect());
}
//# sourceMappingURL=TicketSeeder.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const bcrypt = require('bcryptjs');
const prisma = new client_1.PrismaClient();
const ADMIN_PERMISSIONS = [
    'categories.index',
    'categories.show',
    'categories.store',
    'categories.update',
    'categories.destroy',
    'agents.index',
    'agents.show',
    'agents.store',
    'agents.update',
    'agents.destroy',
    'tickets.index',
    'tickets.show',
    'tickets.store',
    'tickets.update',
    'tickets.destroy',
    'ticket-replies.index',
    'ticket-replies.show',
    'ticket-replies.store',
    'ticket-replies.update',
    'ticket-replies.destroy',
    'failed-jobs.index',
    'failed-jobs.show',
    'failed-jobs.store',
    'failed-jobs.update',
    'failed-jobs.destroy',
    'database-jobs.index',
    'database-jobs.show',
    'database-jobs.store',
    'database-jobs.update',
    'database-jobs.destroy',
];
const AGENT_PERMISSIONS = [
    'categories.index',
    'categories.show',
    'agents.index',
    'agents.show',
    'tickets.index',
    'tickets.show',
    'tickets.store',
    'tickets.update',
    'ticket-replies.index',
    'ticket-replies.show',
    'ticket-replies.store',
    'ticket-replies.update',
    'failed-jobs.index',
    'failed-jobs.show',
    'database-jobs.index',
    'database-jobs.show',
];
const CUSTOMER_PERMISSIONS = [
    'categories.index',
    'categories.show',
    'agents.index',
    'agents.show',
    'tickets.index',
    'tickets.show',
    'tickets.store',
    'ticket-replies.index',
    'ticket-replies.show',
    'ticket-replies.store',
];
async function main() {
    const passwordHash = await bcrypt.hash('password', 10);
    const demoPasswordHash = await bcrypt.hash('password123', 10);
    const adminRole = await prisma.role.upsert({
        where: { slug: 'admin' },
        update: { name: 'Support Administrator' },
        create: { slug: 'admin', name: 'Support Administrator' },
    });
    const agentRole = await prisma.role.upsert({
        where: { slug: 'agent' },
        update: { name: 'Support Agent' },
        create: { slug: 'agent', name: 'Support Agent' },
    });
    const customerRole = await prisma.role.upsert({
        where: { slug: 'customer' },
        update: { name: 'Support Customer' },
        create: { slug: 'customer', name: 'Support Customer' },
    });
    const demoOrg = await prisma.organization.upsert({
        where: { slug: 'demo-org' },
        update: { name: 'DeskPilot Demo Org' },
        create: { slug: 'demo-org', name: 'DeskPilot Demo Org' },
    });
    const otherOrg = await prisma.organization.upsert({
        where: { slug: 'runtime-other-org' },
        update: { name: 'Runtime Other Org' },
        create: { slug: 'runtime-other-org', name: 'Runtime Other Org' },
    });
    for (const org of [demoOrg, otherOrg]) {
        await prisma.orgRolePermission.upsert({
            where: {
                organizationId_roleId: {
                    organizationId: org.id,
                    roleId: adminRole.id,
                },
            },
            update: { permissions: ADMIN_PERMISSIONS },
            create: {
                organizationId: org.id,
                roleId: adminRole.id,
                permissions: ADMIN_PERMISSIONS,
            },
        });
        await prisma.orgRolePermission.upsert({
            where: {
                organizationId_roleId: {
                    organizationId: org.id,
                    roleId: agentRole.id,
                },
            },
            update: { permissions: AGENT_PERMISSIONS },
            create: {
                organizationId: org.id,
                roleId: agentRole.id,
                permissions: AGENT_PERMISSIONS,
            },
        });
        await prisma.orgRolePermission.upsert({
            where: {
                organizationId_roleId: {
                    organizationId: org.id,
                    roleId: customerRole.id,
                },
            },
            update: { permissions: CUSTOMER_PERMISSIONS },
            create: {
                organizationId: org.id,
                roleId: customerRole.id,
                permissions: CUSTOMER_PERMISSIONS,
            },
        });
    }
    const administratorUser = await prisma.user.upsert({
        where: { email: 'administrator@example.com' },
        update: {
            name: 'System Administrator',
            password: passwordHash,
            approved: true,
            profile_completed: true,
            permissions: ADMIN_PERMISSIONS,
        },
        create: {
            email: 'administrator@example.com',
            name: 'System Administrator',
            password: passwordHash,
            approved: true,
            profile_completed: true,
            permissions: ADMIN_PERMISSIONS,
        },
    });
    const viewerUser = await prisma.user.upsert({
        where: { email: 'viewer@example.com' },
        update: {
            name: 'Read-Only Viewer',
            password: passwordHash,
            approved: true,
            profile_completed: true,
            permissions: [
                'categories.index',
                'categories.show',
                'agents.index',
                'agents.show',
                'tickets.index',
                'tickets.show',
                'ticket-replies.index',
                'ticket-replies.show',
                'failed-jobs.index',
                'failed-jobs.show',
                'database-jobs.index',
                'database-jobs.show',
            ],
        },
        create: {
            email: 'viewer@example.com',
            name: 'Read-Only Viewer',
            password: passwordHash,
            approved: true,
            profile_completed: true,
            permissions: [
                'categories.index',
                'categories.show',
                'agents.index',
                'agents.show',
                'tickets.index',
                'tickets.show',
                'ticket-replies.index',
                'ticket-replies.show',
                'failed-jobs.index',
                'failed-jobs.show',
                'database-jobs.index',
                'database-jobs.show',
            ],
        },
    });
    const outsiderUser = await prisma.user.upsert({
        where: { email: 'outsider@example.com' },
        update: {
            name: 'Other Tenant Outsider',
            password: passwordHash,
            approved: true,
            profile_completed: true,
            permissions: ADMIN_PERMISSIONS,
        },
        create: {
            email: 'outsider@example.com',
            name: 'Other Tenant Outsider',
            password: passwordHash,
            approved: true,
            profile_completed: true,
            permissions: ADMIN_PERMISSIONS,
        },
    });
    const alexCustomer = await prisma.user.upsert({
        where: { email: 'alex.rivera@acme.io' },
        update: {
            name: 'Alex Rivera',
            password: demoPasswordHash,
            approved: true,
            profile_completed: true,
            permissions: CUSTOMER_PERMISSIONS,
        },
        create: {
            email: 'alex.rivera@acme.io',
            name: 'Alex Rivera',
            password: demoPasswordHash,
            approved: true,
            profile_completed: true,
            permissions: CUSTOMER_PERMISSIONS,
        },
    });
    const jordanAgent = await prisma.user.upsert({
        where: { email: 'jordan.chen@deskpilot.io' },
        update: {
            name: 'Jordan Chen',
            password: demoPasswordHash,
            approved: true,
            profile_completed: true,
            permissions: AGENT_PERMISSIONS,
        },
        create: {
            email: 'jordan.chen@deskpilot.io',
            name: 'Jordan Chen',
            password: demoPasswordHash,
            approved: true,
            profile_completed: true,
            permissions: AGENT_PERMISSIONS,
        },
    });
    const morganAdmin = await prisma.user.upsert({
        where: { email: 'morgan.vance@deskpilot.io' },
        update: {
            name: 'Morgan Vance',
            password: demoPasswordHash,
            approved: true,
            profile_completed: true,
            permissions: ADMIN_PERMISSIONS,
        },
        create: {
            email: 'morgan.vance@deskpilot.io',
            name: 'Morgan Vance',
            password: demoPasswordHash,
            approved: true,
            profile_completed: true,
            permissions: ADMIN_PERMISSIONS,
        },
    });
    const secondCustomer = await prisma.user.upsert({
        where: { email: 'user1@example.com' },
        update: {
            name: 'User 1',
            password: demoPasswordHash,
            approved: true,
            profile_completed: true,
            permissions: CUSTOMER_PERMISSIONS,
        },
        create: {
            email: 'user1@example.com',
            name: 'User 1',
            password: demoPasswordHash,
            approved: true,
            profile_completed: true,
            permissions: CUSTOMER_PERMISSIONS,
        },
    });
    await prisma.user.upsert({
        where: { email: 'user2@example.com' },
        update: {
            name: 'User 2',
            password: demoPasswordHash,
            approved: false,
            profile_completed: false,
            permissions: [],
        },
        create: {
            email: 'user2@example.com',
            name: 'User 2',
            password: demoPasswordHash,
            approved: false,
            profile_completed: false,
            permissions: [],
        },
    });
    await prisma.userRole.upsert({
        where: {
            userId_organizationId_roleId: {
                userId: administratorUser.id,
                organizationId: demoOrg.id,
                roleId: adminRole.id,
            },
        },
        update: { permissions: ADMIN_PERMISSIONS },
        create: {
            userId: administratorUser.id,
            organizationId: demoOrg.id,
            roleId: adminRole.id,
            permissions: ADMIN_PERMISSIONS,
        },
    });
    await prisma.userRole.upsert({
        where: {
            userId_organizationId_roleId: {
                userId: viewerUser.id,
                organizationId: demoOrg.id,
                roleId: agentRole.id,
            },
        },
        update: {
            permissions: [
                'categories.index',
                'categories.show',
                'agents.index',
                'agents.show',
                'tickets.index',
                'tickets.show',
                'ticket-replies.index',
                'ticket-replies.show',
                'failed-jobs.index',
                'failed-jobs.show',
                'database-jobs.index',
                'database-jobs.show',
            ],
            deniedPermissions: [
                'categories.store',
                'categories.update',
                'categories.destroy',
                'agents.store',
                'agents.update',
                'agents.destroy',
                'tickets.store',
                'tickets.update',
                'tickets.destroy',
                'ticket-replies.store',
                'ticket-replies.update',
                'ticket-replies.destroy',
                'failed-jobs.store',
                'failed-jobs.update',
                'failed-jobs.destroy',
                'database-jobs.store',
                'database-jobs.update',
                'database-jobs.destroy',
            ],
        },
        create: {
            userId: viewerUser.id,
            organizationId: demoOrg.id,
            roleId: agentRole.id,
            permissions: [
                'categories.index',
                'categories.show',
                'agents.index',
                'agents.show',
                'tickets.index',
                'tickets.show',
                'ticket-replies.index',
                'ticket-replies.show',
                'failed-jobs.index',
                'failed-jobs.show',
                'database-jobs.index',
                'database-jobs.show',
            ],
            deniedPermissions: [
                'categories.store',
                'categories.update',
                'categories.destroy',
                'agents.store',
                'agents.update',
                'agents.destroy',
                'tickets.store',
                'tickets.update',
                'tickets.destroy',
                'ticket-replies.store',
                'ticket-replies.update',
                'ticket-replies.destroy',
                'failed-jobs.store',
                'failed-jobs.update',
                'failed-jobs.destroy',
                'database-jobs.store',
                'database-jobs.update',
                'database-jobs.destroy',
            ],
        },
    });
    await prisma.userRole.upsert({
        where: {
            userId_organizationId_roleId: {
                userId: outsiderUser.id,
                organizationId: otherOrg.id,
                roleId: adminRole.id,
            },
        },
        update: { permissions: ADMIN_PERMISSIONS },
        create: {
            userId: outsiderUser.id,
            organizationId: otherOrg.id,
            roleId: adminRole.id,
            permissions: ADMIN_PERMISSIONS,
        },
    });
    await prisma.userRole.upsert({
        where: {
            userId_organizationId_roleId: {
                userId: alexCustomer.id,
                organizationId: demoOrg.id,
                roleId: customerRole.id,
            },
        },
        update: { permissions: CUSTOMER_PERMISSIONS },
        create: {
            userId: alexCustomer.id,
            organizationId: demoOrg.id,
            roleId: customerRole.id,
            permissions: CUSTOMER_PERMISSIONS,
        },
    });
    await prisma.userRole.upsert({
        where: {
            userId_organizationId_roleId: {
                userId: jordanAgent.id,
                organizationId: demoOrg.id,
                roleId: agentRole.id,
            },
        },
        update: { permissions: AGENT_PERMISSIONS },
        create: {
            userId: jordanAgent.id,
            organizationId: demoOrg.id,
            roleId: agentRole.id,
            permissions: AGENT_PERMISSIONS,
        },
    });
    await prisma.userRole.upsert({
        where: {
            userId_organizationId_roleId: {
                userId: morganAdmin.id,
                organizationId: demoOrg.id,
                roleId: adminRole.id,
            },
        },
        update: { permissions: ADMIN_PERMISSIONS },
        create: {
            userId: morganAdmin.id,
            organizationId: demoOrg.id,
            roleId: adminRole.id,
            permissions: ADMIN_PERMISSIONS,
        },
    });
    await prisma.userRole.upsert({
        where: {
            userId_organizationId_roleId: {
                userId: secondCustomer.id,
                organizationId: demoOrg.id,
                roleId: customerRole.id,
            },
        },
        update: { permissions: CUSTOMER_PERMISSIONS },
        create: {
            userId: secondCustomer.id,
            organizationId: demoOrg.id,
            roleId: customerRole.id,
            permissions: CUSTOMER_PERMISSIONS,
        },
    });
    const categoryDefinitions = [
        {
            name: 'Technical Support',
            slug: 'technical-support',
            description: 'Inquiries regarding platform bugs, system errors, and connectivity failures',
            is_active: true,
        },
        {
            name: 'Billing & Invoicing',
            slug: 'billing-invoicing',
            description: 'Subscription management, payment processing, upgrades, and invoice inquiries',
            is_active: true,
        },
        {
            name: 'Account Access',
            slug: 'account-access',
            description: 'Password resets, multi-factor authentication issues, and credential lockout',
            is_active: true,
        },
        {
            name: 'Feature Request',
            slug: 'feature-request',
            description: 'Customer proposals for new workflow tools, integrations, and enhancements',
            is_active: true,
        },
        {
            name: 'Bug Report',
            slug: 'bug-report',
            description: 'Confirmed platform malfunctions, regression reports, and UI glitches',
            is_active: true,
        },
    ];
    const categoriesBySlug = {};
    for (const cat of categoryDefinitions) {
        const existing = await prisma.category.findFirst({
            where: { organizationId: demoOrg.id, slug: cat.slug },
        });
        const record = existing
            ? await prisma.category.update({
                where: { id: existing.id },
                data: cat,
            })
            : await prisma.category.create({
                data: { ...cat, organizationId: demoOrg.id },
            });
        categoriesBySlug[cat.slug] = record;
    }
    const agentDefinitions = [
        { name: 'Jordan Chen', user_id: jordanAgent.id, is_active: true },
        { name: 'Sarah Support', user_id: morganAdmin.id, is_active: true },
    ];
    const agentsByName = {};
    for (const ag of agentDefinitions) {
        const existing = await prisma.agent.findFirst({
            where: { organizationId: demoOrg.id, name: ag.name },
        });
        const record = existing
            ? await prisma.agent.update({
                where: { id: existing.id },
                data: ag,
            })
            : await prisma.agent.create({
                data: { ...ag, organizationId: demoOrg.id },
            });
        agentsByName[ag.name] = record;
    }
    const ticketDefinitions = [
        {
            subject: 'Unable to connect to database cluster from worker node',
            description: 'Worker service logs show connection timeout after 30000ms attempting to reach postgres replica pool.',
            priority: 'high',
            status: 'open',
            user_id: alexCustomer.id,
            agent_id: null,
            category_id: categoriesBySlug['technical-support'].id,
            ai_draft_status: 'ready',
            ai_suggested_category: 'Technical Support',
            ai_draft_content: 'Thank you for reaching out. Please verify that the security group on your Postgres cluster permits inbound TCP traffic on port 5432 from your worker subnet, and ensure pg_hba.conf includes your worker CIDR range.',
            ai_draft_error: null,
            resolved_at: null,
            closed_at: null,
            replies: [
                {
                    user_id: alexCustomer.id,
                    content: 'Worker service logs show connection timeout after 30000ms attempting to reach postgres replica pool.',
                    is_internal_note: false,
                },
                {
                    user_id: jordanAgent.id,
                    content: 'Customer is running dedicated VPC peering. Note for triage: check routing table entries before responding.',
                    is_internal_note: true,
                },
            ],
        },
        {
            subject: 'Disputed charge on invoice INV-2024-0889',
            description: 'We were billed for 25 agent seats instead of the contracted 15 seats on our monthly renewal invoice.',
            priority: 'medium',
            status: 'open',
            user_id: alexCustomer.id,
            agent_id: null,
            category_id: categoriesBySlug['billing-invoicing'].id,
            ai_draft_status: 'pending',
            ai_suggested_category: 'Billing & Invoicing',
            ai_draft_content: null,
            ai_draft_error: null,
            resolved_at: null,
            closed_at: null,
            replies: [],
        },
        {
            subject: 'SSO SAML authentication loop with Okta identity provider',
            description: 'Our team members are stuck in an infinite redirect loop when authenticating via Okta SAML 2.0 single sign-on.',
            priority: 'urgent',
            status: 'in_progress',
            user_id: alexCustomer.id,
            agent_id: agentsByName['Jordan Chen'].id,
            category_id: categoriesBySlug['account-access'].id,
            ai_draft_status: 'ready',
            ai_suggested_category: 'Account Access',
            ai_draft_content: 'Hello, this usually occurs when the ACS URL in Okta does not match your DeskPilot tenant domain or when the assertion encryption certificate has expired. Please verify your Okta assertion settings.',
            ai_draft_error: null,
            resolved_at: null,
            closed_at: null,
            replies: [
                {
                    user_id: jordanAgent.id,
                    content: 'Hello, this usually occurs when the ACS URL in Okta does not match your DeskPilot tenant domain or when the assertion encryption certificate has expired. Please verify your Okta assertion settings.',
                    is_internal_note: false,
                },
                {
                    user_id: alexCustomer.id,
                    content: 'We checked the ACS URL and it was pointing to our old staging URL! We updated it and 50% of the team is in. Still seeing one user with assertion failure.',
                    is_internal_note: false,
                },
            ],
        },
        {
            subject: 'Export CSV button throws 500 internal server error on date range filter',
            description: 'When filtering tickets by date range 2024-01-01 to 2024-03-31 and clicking Export CSV, the page displays error 500.',
            priority: 'medium',
            status: 'resolved',
            user_id: alexCustomer.id,
            agent_id: agentsByName['Jordan Chen'].id,
            category_id: categoriesBySlug['bug-report'].id,
            ai_draft_status: 'ready',
            ai_suggested_category: 'Bug Report',
            ai_draft_content: 'Hi there, thank you for reporting this issue. A patch has been deployed in v2.4.1 to sanitize timestamp bounds during export.',
            ai_draft_error: null,
            resolved_at: new Date('2025-04-12T16:30:00Z'),
            closed_at: null,
            replies: [
                {
                    user_id: alexCustomer.id,
                    content: 'When filtering tickets by date range 2024-01-01 to 2024-03-31 and clicking Export CSV, the page displays error 500.',
                    is_internal_note: false,
                },
                {
                    user_id: jordanAgent.id,
                    content: 'I was able to reproduce the error in staging. The date parser is expecting ISO8601 strings but received unix epochs from the picker. Passing to backend engineering.',
                    is_internal_note: true,
                },
                {
                    user_id: jordanAgent.id,
                    content: 'Hello! Our engineering team has deployed hotfix v2.4.1 resolving the CSV export issue. Could you please verify on your end?',
                    is_internal_note: false,
                },
                {
                    user_id: alexCustomer.id,
                    content: 'Just tested the export with the exact same date range and the CSV generated successfully. Thank you!',
                    is_internal_note: false,
                },
            ],
        },
        {
            subject: 'Webhook notifications on ticket status change',
            description: 'We would like outbound webhook dispatch whenever ticket status transitions to resolved or closed.',
            priority: 'low',
            status: 'closed',
            user_id: alexCustomer.id,
            agent_id: agentsByName['Sarah Support'].id,
            category_id: categoriesBySlug['feature-request'].id,
            ai_draft_status: 'ready',
            ai_suggested_category: 'Feature Request',
            ai_draft_content: 'Thanks for the suggestion! Outbound webhooks are planned on our Q3 public roadmap for integration partners.',
            ai_draft_error: null,
            resolved_at: new Date('2025-03-15T11:00:00Z'),
            closed_at: new Date('2025-03-18T09:00:00Z'),
            replies: [],
        },
        {
            subject: 'Custom domain SSL certificate renewal failed',
            description: "Our custom portal domain support.example.com failed automated Let's Encrypt SSL certificate renewal.",
            priority: 'high',
            status: 'open',
            user_id: secondCustomer.id,
            agent_id: null,
            category_id: categoriesBySlug['technical-support'].id,
            ai_draft_status: 'failed',
            ai_suggested_category: 'Technical Support',
            ai_draft_content: null,
            ai_draft_error: 'AI model rate limit exceeded (HTTP 429). Will retry via background worker exponential backoff.',
            resolved_at: null,
            closed_at: null,
            replies: [
                {
                    user_id: secondCustomer.id,
                    content: 'Please help renew the SSL certificate on our custom domain.',
                    is_internal_note: false,
                },
            ],
        },
    ];
    for (const t of ticketDefinitions) {
        const { replies, ...ticketData } = t;
        const existingTicket = await prisma.ticket.findFirst({
            where: { organizationId: demoOrg.id, subject: ticketData.subject },
        });
        const savedTicket = existingTicket
            ? await prisma.ticket.update({
                where: { id: existingTicket.id },
                data: ticketData,
            })
            : await prisma.ticket.create({
                data: { ...ticketData, organizationId: demoOrg.id },
            });
        for (const r of replies) {
            const existingReply = await prisma.ticketReply.findFirst({
                where: { ticket_id: savedTicket.id, content: r.content },
            });
            if (!existingReply) {
                await prisma.ticketReply.create({
                    data: {
                        ticket_id: savedTicket.id,
                        user_id: r.user_id,
                        content: r.content,
                        is_internal_note: r.is_internal_note,
                    },
                });
            }
        }
    }
    const failedUuid = '7a13f69a-4c20-3d89-7a59-4a0c95089988';
    const existingFailed = await prisma.failedJob.findFirst({
        where: { organizationId: demoOrg.id, uuid: failedUuid },
    });
    if (!existingFailed) {
        await prisma.failedJob.create({
            data: {
                organizationId: demoOrg.id,
                uuid: failedUuid,
                connection: 'database',
                queue: 'ai-triage',
                payload: JSON.stringify({
                    uuid: failedUuid,
                    displayName: 'ProcessTicketAiDraft',
                    maxTries: 3,
                    data: { ticketId: 6 },
                }),
                exception: 'ConnectionException: AI Provider connection timeout after 15000ms at AiTriageService:84',
                failed_at: new Date('2025-05-14T14:45:10Z'),
            },
        });
    }
    const jobDefinitions = [
        {
            queue: 'default',
            payload: JSON.stringify({
                uuid: '9c35a8bc-6e42-4f01-9a71-6c2e172a1101',
                displayName: 'ProcessTicketAiDraft',
                maxTries: 3,
                timeout: 60,
                data: { ticketId: 5 },
            }),
            attempts: 0,
            reserved_at: null,
            available_at: 1715698800,
            created_at_epoch: 1715698800,
        },
        {
            queue: 'ai-triage',
            payload: JSON.stringify({
                uuid: '8b24a7ab-5d31-4e90-8b60-5b1d06190099',
                displayName: 'ProcessTicketAiDraft',
                maxTries: 3,
                timeout: 60,
                data: { ticketId: 6 },
            }),
            attempts: 1,
            reserved_at: 1715698860,
            available_at: 1715698860,
            created_at_epoch: 1715698850,
        },
    ];
    for (const job of jobDefinitions) {
        const existingJob = await prisma.databaseJob.findFirst({
            where: { organizationId: demoOrg.id, payload: job.payload },
        });
        if (!existingJob) {
            await prisma.databaseJob.create({
                data: { ...job, organizationId: demoOrg.id },
            });
        }
    }
    let otherCategory = await prisma.category.findFirst({
        where: { organizationId: otherOrg.id, slug: 'other-general' },
    });
    if (!otherCategory) {
        otherCategory = await prisma.category.create({
            data: {
                organizationId: otherOrg.id,
                name: 'Other Org Support',
                slug: 'other-general',
                description: 'Support category for runtime-other-org',
                is_active: true,
            },
        });
    }
    let otherAgent = await prisma.agent.findFirst({
        where: { organizationId: otherOrg.id, name: 'Outsider Agent' },
    });
    if (!otherAgent) {
        otherAgent = await prisma.agent.create({
            data: {
                organizationId: otherOrg.id,
                user_id: outsiderUser.id,
                name: 'Outsider Agent',
                is_active: true,
            },
        });
    }
    let otherTicket = await prisma.ticket.findFirst({
        where: { organizationId: otherOrg.id, subject: 'Other Org Representative Ticket' },
    });
    if (!otherTicket) {
        otherTicket = await prisma.ticket.create({
            data: {
                organizationId: otherOrg.id,
                user_id: outsiderUser.id,
                agent_id: otherAgent.id,
                category_id: otherCategory.id,
                subject: 'Other Org Representative Ticket',
                description: 'Representative ticket for cross-tenant isolation testing.',
                priority: 'medium',
                status: 'open',
                ai_draft_status: 'pending',
            },
        });
    }
    const existingOtherReply = await prisma.ticketReply.findFirst({
        where: { ticket_id: otherTicket.id },
    });
    if (!existingOtherReply) {
        await prisma.ticketReply.create({
            data: {
                ticket_id: otherTicket.id,
                user_id: outsiderUser.id,
                content: 'Representative reply in runtime-other-org',
                is_internal_note: false,
            },
        });
    }
    const existingOtherFailed = await prisma.failedJob.findFirst({
        where: { organizationId: otherOrg.id, uuid: 'other-org-failed-job-uuid' },
    });
    if (!existingOtherFailed) {
        await prisma.failedJob.create({
            data: {
                organizationId: otherOrg.id,
                uuid: 'other-org-failed-job-uuid',
                connection: 'database',
                queue: 'default',
                payload: '{"job":"OtherOrgJob"}',
                exception: 'RuntimeException: Other org test exception',
            },
        });
    }
    const existingOtherJob = await prisma.databaseJob.findFirst({
        where: { organizationId: otherOrg.id, queue: 'other-queue' },
    });
    if (!existingOtherJob) {
        await prisma.databaseJob.create({
            data: {
                organizationId: otherOrg.id,
                queue: 'other-queue',
                payload: '{"job":"OtherOrgPendingJob"}',
                attempts: 1,
            },
        });
    }
    console.log('Seed completed successfully.');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ticketsRegistration = void 0;
const zod_1 = require("zod");
const TicketPolicy_1 = require("../policies/TicketPolicy");
const validationStore = {
    admin: zod_1.z.object({
        user_id: zod_1.z.number().int().nullable().optional(),
        agent_id: zod_1.z.number().int().nullable().optional(),
        category_id: zod_1.z.number().int().nullable().optional(),
        subject: zod_1.z.string().min(1).max(255),
        description: zod_1.z.string().min(1),
        priority: zod_1.z.enum(['low', 'medium', 'high', 'urgent']).optional(),
        status: zod_1.z.enum(['open', 'in_progress', 'resolved', 'closed']).optional(),
        ai_draft_status: zod_1.z.enum(['pending', 'ready', 'failed']).optional(),
        ai_draft_content: zod_1.z.string().nullable().optional(),
        ai_draft_error: zod_1.z.string().nullable().optional(),
        ai_suggested_category: zod_1.z.string().nullable().optional(),
        ai_confidence: zod_1.z.number().min(0).max(1).nullable().optional(),
        ai_category_reasoning: zod_1.z.string().nullable().optional(),
        ai_draft_reasoning: zod_1.z.string().nullable().optional(),
        resolved_at: zod_1.z
            .string()
            .datetime({ offset: true })
            .or(zod_1.z.date())
            .nullable()
            .optional(),
        closed_at: zod_1.z
            .string()
            .datetime({ offset: true })
            .or(zod_1.z.date())
            .nullable()
            .optional(),
    }),
    agent: zod_1.z.object({
        user_id: zod_1.z.number().int().nullable().optional(),
        agent_id: zod_1.z.number().int().nullable().optional(),
        category_id: zod_1.z.number().int().nullable().optional(),
        subject: zod_1.z.string().min(1).max(255),
        description: zod_1.z.string().min(1),
        priority: zod_1.z.enum(['low', 'medium', 'high', 'urgent']).optional(),
        status: zod_1.z.enum(['open', 'in_progress', 'resolved', 'closed']).optional(),
    }),
    customer: zod_1.z.object({
        user_id: zod_1.z.number().int().nullable().optional(),
        subject: zod_1.z.string().min(1).max(255),
        description: zod_1.z.string().min(1),
        priority: zod_1.z.enum(['low', 'medium', 'high', 'urgent']).optional(),
        category_id: zod_1.z.number().int().nullable().optional(),
    }),
    '*': zod_1.z.object({
        user_id: zod_1.z.number().int().nullable().optional(),
        agent_id: zod_1.z.number().int().nullable().optional(),
        category_id: zod_1.z.number().int().nullable().optional(),
        subject: zod_1.z.string().min(1).max(255),
        description: zod_1.z.string().min(1),
        priority: zod_1.z.enum(['low', 'medium', 'high', 'urgent']).optional(),
        status: zod_1.z.enum(['open', 'in_progress', 'resolved', 'closed']).optional(),
        ai_draft_status: zod_1.z.enum(['pending', 'ready', 'failed']).optional(),
        ai_draft_content: zod_1.z.string().nullable().optional(),
        ai_draft_error: zod_1.z.string().nullable().optional(),
        ai_suggested_category: zod_1.z.string().nullable().optional(),
        ai_confidence: zod_1.z.number().min(0).max(1).nullable().optional(),
        ai_category_reasoning: zod_1.z.string().nullable().optional(),
        ai_draft_reasoning: zod_1.z.string().nullable().optional(),
        resolved_at: zod_1.z
            .string()
            .datetime({ offset: true })
            .or(zod_1.z.date())
            .nullable()
            .optional(),
        closed_at: zod_1.z
            .string()
            .datetime({ offset: true })
            .or(zod_1.z.date())
            .nullable()
            .optional(),
    }),
};
const validationUpdate = {
    admin: zod_1.z.object({
        user_id: zod_1.z.number().int().nullable().optional(),
        agent_id: zod_1.z.number().int().nullable().optional(),
        category_id: zod_1.z.number().int().nullable().optional(),
        subject: zod_1.z.string().min(1).max(255).optional(),
        description: zod_1.z.string().min(1).optional(),
        priority: zod_1.z.enum(['low', 'medium', 'high', 'urgent']).optional(),
        status: zod_1.z.enum(['open', 'in_progress', 'resolved', 'closed']).optional(),
        ai_draft_status: zod_1.z.enum(['pending', 'ready', 'failed']).optional(),
        ai_draft_content: zod_1.z.string().nullable().optional(),
        ai_draft_error: zod_1.z.string().nullable().optional(),
        ai_suggested_category: zod_1.z.string().nullable().optional(),
        ai_confidence: zod_1.z.number().min(0).max(1).nullable().optional(),
        ai_category_reasoning: zod_1.z.string().nullable().optional(),
        ai_draft_reasoning: zod_1.z.string().nullable().optional(),
        resolved_at: zod_1.z
            .string()
            .datetime({ offset: true })
            .or(zod_1.z.date())
            .nullable()
            .optional(),
        closed_at: zod_1.z
            .string()
            .datetime({ offset: true })
            .or(zod_1.z.date())
            .nullable()
            .optional(),
    }),
    agent: zod_1.z.object({
        agent_id: zod_1.z.number().int().nullable().optional(),
        category_id: zod_1.z.number().int().nullable().optional(),
        subject: zod_1.z.string().min(1).max(255).optional(),
        description: zod_1.z.string().min(1).optional(),
        priority: zod_1.z.enum(['low', 'medium', 'high', 'urgent']).optional(),
        status: zod_1.z.enum(['open', 'in_progress', 'resolved', 'closed']).optional(),
        ai_draft_status: zod_1.z.enum(['pending', 'ready', 'failed']).optional(),
        ai_draft_content: zod_1.z.string().nullable().optional(),
        ai_draft_error: zod_1.z.string().nullable().optional(),
        ai_suggested_category: zod_1.z.string().nullable().optional(),
        ai_confidence: zod_1.z.number().min(0).max(1).nullable().optional(),
        ai_category_reasoning: zod_1.z.string().nullable().optional(),
        ai_draft_reasoning: zod_1.z.string().nullable().optional(),
        resolved_at: zod_1.z
            .string()
            .datetime({ offset: true })
            .or(zod_1.z.date())
            .nullable()
            .optional(),
        closed_at: zod_1.z
            .string()
            .datetime({ offset: true })
            .or(zod_1.z.date())
            .nullable()
            .optional(),
    }),
    customer: zod_1.z.object({}),
    '*': zod_1.z.object({
        user_id: zod_1.z.number().int().nullable().optional(),
        agent_id: zod_1.z.number().int().nullable().optional(),
        category_id: zod_1.z.number().int().nullable().optional(),
        subject: zod_1.z.string().min(1).max(255).optional(),
        description: zod_1.z.string().min(1).optional(),
        priority: zod_1.z.enum(['low', 'medium', 'high', 'urgent']).optional(),
        status: zod_1.z.enum(['open', 'in_progress', 'resolved', 'closed']).optional(),
        ai_draft_status: zod_1.z.enum(['pending', 'ready', 'failed']).optional(),
        ai_draft_content: zod_1.z.string().nullable().optional(),
        ai_draft_error: zod_1.z.string().nullable().optional(),
        ai_suggested_category: zod_1.z.string().nullable().optional(),
        ai_confidence: zod_1.z.number().min(0).max(1).nullable().optional(),
        ai_category_reasoning: zod_1.z.string().nullable().optional(),
        ai_draft_reasoning: zod_1.z.string().nullable().optional(),
        resolved_at: zod_1.z
            .string()
            .datetime({ offset: true })
            .or(zod_1.z.date())
            .nullable()
            .optional(),
        closed_at: zod_1.z
            .string()
            .datetime({ offset: true })
            .or(zod_1.z.date())
            .nullable()
            .optional(),
    }),
};
exports.ticketsRegistration = {
    model: 'ticket',
    policy: TicketPolicy_1.TicketPolicy,
    validationStore,
    validationUpdate,
    belongsToOrganization: true,
    softDeletes: false,
    hasAuditTrail: true,
};
//# sourceMappingURL=TicketResource.js.map
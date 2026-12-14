"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ticketRepliesRegistration = void 0;
const zod_1 = require("zod");
const TicketReplyPolicy_1 = require("../policies/TicketReplyPolicy");
const validationStore = {
    admin: zod_1.z.object({
        ticket_id: zod_1.z.number().int(),
        user_id: zod_1.z.number().int().nullable().optional(),
        content: zod_1.z.string().min(1),
        is_internal_note: zod_1.z.boolean().optional(),
    }),
    agent: zod_1.z.object({
        ticket_id: zod_1.z.number().int(),
        user_id: zod_1.z.number().int().nullable().optional(),
        content: zod_1.z.string().min(1),
        is_internal_note: zod_1.z.boolean().optional(),
    }),
    customer: zod_1.z.object({
        ticket_id: zod_1.z.number().int(),
        user_id: zod_1.z.number().int().nullable().optional(),
        content: zod_1.z.string().min(1),
    }),
    '*': zod_1.z.object({
        ticket_id: zod_1.z.number().int(),
        user_id: zod_1.z.number().int().nullable().optional(),
        content: zod_1.z.string().min(1),
        is_internal_note: zod_1.z.boolean().optional(),
    }),
};
const validationUpdate = {
    admin: zod_1.z.object({
        content: zod_1.z.string().min(1).optional(),
        is_internal_note: zod_1.z.boolean().optional(),
    }),
    agent: zod_1.z.object({
        content: zod_1.z.string().min(1).optional(),
        is_internal_note: zod_1.z.boolean().optional(),
    }),
    customer: zod_1.z.object({}),
    '*': zod_1.z.object({
        content: zod_1.z.string().min(1).optional(),
        is_internal_note: zod_1.z.boolean().optional(),
    }),
};
exports.ticketRepliesRegistration = {
    model: 'ticketReply',
    policy: TicketReplyPolicy_1.TicketReplyPolicy,
    validationStore,
    validationUpdate,
    belongsToOrganization: false,
    owner: 'ticket',
    softDeletes: false,
    hasAuditTrail: true,
};
//# sourceMappingURL=TicketReplyResource.js.map
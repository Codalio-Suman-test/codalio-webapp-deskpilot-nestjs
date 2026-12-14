"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.agentsRegistration = void 0;
const zod_1 = require("zod");
const AgentPolicy_1 = require("../policies/AgentPolicy");
const validationStore = {
    admin: zod_1.z.object({
        user_id: zod_1.z.number().int().nullable().optional(),
        name: zod_1.z.string().min(1).max(255),
        is_active: zod_1.z.boolean().optional(),
    }),
    agent: zod_1.z.object({}),
    customer: zod_1.z.object({}),
    '*': zod_1.z.object({
        user_id: zod_1.z.number().int().nullable().optional(),
        name: zod_1.z.string().min(1).max(255),
        is_active: zod_1.z.boolean().optional(),
    }),
};
const validationUpdate = {
    admin: zod_1.z.object({
        user_id: zod_1.z.number().int().nullable().optional(),
        name: zod_1.z.string().min(1).max(255).optional(),
        is_active: zod_1.z.boolean().optional(),
    }),
    agent: zod_1.z.object({}),
    customer: zod_1.z.object({}),
    '*': zod_1.z.object({
        user_id: zod_1.z.number().int().nullable().optional(),
        name: zod_1.z.string().min(1).max(255).optional(),
        is_active: zod_1.z.boolean().optional(),
    }),
};
exports.agentsRegistration = {
    model: 'agent',
    policy: AgentPolicy_1.AgentPolicy,
    validationStore,
    validationUpdate,
    belongsToOrganization: true,
    softDeletes: false,
    hasAuditTrail: true,
};
//# sourceMappingURL=AgentResource.js.map
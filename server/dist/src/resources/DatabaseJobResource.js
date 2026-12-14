"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.databaseJobsRegistration = void 0;
const zod_1 = require("zod");
const DatabaseJobPolicy_1 = require("../policies/DatabaseJobPolicy");
const validationStore = {
    admin: zod_1.z.object({
        queue: zod_1.z.string().min(1).optional(),
        payload: zod_1.z.string().min(1),
        attempts: zod_1.z.number().int().optional(),
        reserved_at: zod_1.z.number().int().nullable().optional(),
        available_at: zod_1.z.number().int().nullable().optional(),
        created_at_epoch: zod_1.z.number().int().nullable().optional(),
    }),
    agent: zod_1.z.object({}),
    customer: zod_1.z.object({}),
    '*': zod_1.z.object({
        queue: zod_1.z.string().min(1).optional(),
        payload: zod_1.z.string().min(1),
        attempts: zod_1.z.number().int().optional(),
        reserved_at: zod_1.z.number().int().nullable().optional(),
        available_at: zod_1.z.number().int().nullable().optional(),
        created_at_epoch: zod_1.z.number().int().nullable().optional(),
    }),
};
const validationUpdate = {
    admin: zod_1.z.object({
        queue: zod_1.z.string().min(1).optional(),
        payload: zod_1.z.string().min(1).optional(),
        attempts: zod_1.z.number().int().optional(),
        reserved_at: zod_1.z.number().int().nullable().optional(),
        available_at: zod_1.z.number().int().nullable().optional(),
        created_at_epoch: zod_1.z.number().int().nullable().optional(),
    }),
    agent: zod_1.z.object({}),
    customer: zod_1.z.object({}),
    '*': zod_1.z.object({
        queue: zod_1.z.string().min(1).optional(),
        payload: zod_1.z.string().min(1).optional(),
        attempts: zod_1.z.number().int().optional(),
        reserved_at: zod_1.z.number().int().nullable().optional(),
        available_at: zod_1.z.number().int().nullable().optional(),
        created_at_epoch: zod_1.z.number().int().nullable().optional(),
    }),
};
exports.databaseJobsRegistration = {
    model: 'databaseJob',
    policy: DatabaseJobPolicy_1.DatabaseJobPolicy,
    validationStore,
    validationUpdate,
    belongsToOrganization: true,
    softDeletes: false,
    hasAuditTrail: false,
};
//# sourceMappingURL=DatabaseJobResource.js.map
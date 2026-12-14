"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.failedJobsRegistration = void 0;
const zod_1 = require("zod");
const FailedJobPolicy_1 = require("../policies/FailedJobPolicy");
const validationStore = {
    admin: zod_1.z.object({
        uuid: zod_1.z.string().min(1),
        connection: zod_1.z.string().min(1).optional(),
        queue: zod_1.z.string().min(1).optional(),
        payload: zod_1.z.string().min(1),
        exception: zod_1.z.string().min(1),
        failed_at: zod_1.z.string().datetime({ offset: true }).or(zod_1.z.date()).nullable().optional(),
    }),
    agent: zod_1.z.object({}),
    customer: zod_1.z.object({}),
    '*': zod_1.z.object({
        uuid: zod_1.z.string().min(1),
        connection: zod_1.z.string().min(1).optional(),
        queue: zod_1.z.string().min(1).optional(),
        payload: zod_1.z.string().min(1),
        exception: zod_1.z.string().min(1),
        failed_at: zod_1.z.string().datetime({ offset: true }).or(zod_1.z.date()).nullable().optional(),
    }),
};
const validationUpdate = {
    admin: zod_1.z.object({
        uuid: zod_1.z.string().min(1).optional(),
        connection: zod_1.z.string().min(1).optional(),
        queue: zod_1.z.string().min(1).optional(),
        payload: zod_1.z.string().min(1).optional(),
        exception: zod_1.z.string().min(1).optional(),
        failed_at: zod_1.z.string().datetime({ offset: true }).or(zod_1.z.date()).nullable().optional(),
    }),
    agent: zod_1.z.object({}),
    customer: zod_1.z.object({}),
    '*': zod_1.z.object({
        uuid: zod_1.z.string().min(1).optional(),
        connection: zod_1.z.string().min(1).optional(),
        queue: zod_1.z.string().min(1).optional(),
        payload: zod_1.z.string().min(1).optional(),
        exception: zod_1.z.string().min(1).optional(),
        failed_at: zod_1.z.string().datetime({ offset: true }).or(zod_1.z.date()).nullable().optional(),
    }),
};
exports.failedJobsRegistration = {
    model: 'failedJob',
    policy: FailedJobPolicy_1.FailedJobPolicy,
    validationStore,
    validationUpdate,
    belongsToOrganization: true,
    softDeletes: false,
    hasAuditTrail: false,
};
//# sourceMappingURL=FailedJobResource.js.map
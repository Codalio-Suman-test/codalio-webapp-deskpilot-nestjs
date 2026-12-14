"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoriesRegistration = void 0;
const zod_1 = require("zod");
const CategoryPolicy_1 = require("../policies/CategoryPolicy");
const validationStore = {
    admin: zod_1.z.object({
        name: zod_1.z.string().min(1).max(255),
        slug: zod_1.z.string().min(1).max(255),
        description: zod_1.z.string().nullable().optional(),
        is_active: zod_1.z.boolean().optional(),
    }),
    agent: zod_1.z.object({}),
    customer: zod_1.z.object({}),
    '*': zod_1.z.object({
        name: zod_1.z.string().min(1).max(255),
        slug: zod_1.z.string().min(1).max(255),
        description: zod_1.z.string().nullable().optional(),
        is_active: zod_1.z.boolean().optional(),
    }),
};
const validationUpdate = {
    admin: zod_1.z.object({
        name: zod_1.z.string().min(1).max(255).optional(),
        slug: zod_1.z.string().min(1).max(255).optional(),
        description: zod_1.z.string().nullable().optional(),
        is_active: zod_1.z.boolean().optional(),
    }),
    agent: zod_1.z.object({}),
    customer: zod_1.z.object({}),
    '*': zod_1.z.object({
        name: zod_1.z.string().min(1).max(255).optional(),
        slug: zod_1.z.string().min(1).max(255).optional(),
        description: zod_1.z.string().nullable().optional(),
        is_active: zod_1.z.boolean().optional(),
    }),
};
exports.categoriesRegistration = {
    model: 'category',
    policy: CategoryPolicy_1.CategoryPolicy,
    validationStore,
    validationUpdate,
    belongsToOrganization: true,
    softDeletes: false,
    hasAuditTrail: true,
};
//# sourceMappingURL=CategoryResource.js.map
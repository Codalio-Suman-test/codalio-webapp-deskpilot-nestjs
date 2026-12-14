"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rhinoConfig = exports.prisma = void 0;
const client_1 = require("@prisma/client");
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
const rhino_models_1 = require("./codalio/rhino.models");
const CategoryResource_1 = require("./resources/CategoryResource");
const AgentResource_1 = require("./resources/AgentResource");
const TicketResource_1 = require("./resources/TicketResource");
const TicketReplyResource_1 = require("./resources/TicketReplyResource");
const FailedJobResource_1 = require("./resources/FailedJobResource");
const DatabaseJobResource_1 = require("./resources/DatabaseJobResource");
const TicketCustomerScope_1 = require("./scopes/TicketCustomerScope");
const TicketReplyCustomerScope_1 = require("./scopes/TicketReplyCustomerScope");
exports.prisma = new client_1.PrismaClient();
class ReadOnlyAuthenticatedPolicy extends rhino_nestjs_1.ResourcePolicy {
    viewAny(user) {
        return Boolean(user);
    }
    view(user) {
        return Boolean(user);
    }
    create() {
        return false;
    }
    update() {
        return false;
    }
    delete() {
        return false;
    }
}
exports.rhinoConfig = {
    prismaClient: exports.prisma,
    models: {
        ...rhino_models_1.codalioModels,
        role: {
            model: 'role',
            policy: ReadOnlyAuthenticatedPolicy,
            exceptActions: ['store', 'update', 'destroy'],
            allowedFields: ['id', 'name', 'slug'],
        },
        organizations: {
            model: 'organization',
            policy: ReadOnlyAuthenticatedPolicy,
            exceptActions: ['store', 'update', 'destroy'],
            allowedFields: ['id', 'name', 'slug'],
        },
        users: {
            model: 'user',
            policy: ReadOnlyAuthenticatedPolicy,
            exceptActions: ['store', 'update', 'destroy'],
            additionalHiddenColumns: ['password'],
            allowedFilters: ['email', 'approved', 'profile_completed'],
            allowedFields: ['id', 'name', 'email', 'approved', 'profile_completed'],
        },
        categories: {
            ...CategoryResource_1.categoriesRegistration,
            model: 'category',
            allowedFilters: ['name', 'slug', 'is_active'],
            allowedSorts: ['id', 'name', 'slug', 'createdAt', 'updatedAt'],
            defaultSort: 'id',
            allowedSearch: ['name', 'slug', 'description'],
            allowedFields: [
                'id',
                'organizationId',
                'name',
                'slug',
                'description',
                'is_active',
            ],
        },
        agents: {
            ...AgentResource_1.agentsRegistration,
            model: 'agent',
            allowedFilters: ['user_id', 'name', 'is_active'],
            allowedSorts: ['id', 'name', 'createdAt', 'updatedAt'],
            defaultSort: 'id',
            allowedSearch: ['name'],
            allowedIncludes: ['user'],
            allowedFields: ['id', 'organizationId', 'user_id', 'name', 'is_active'],
        },
        tickets: {
            ...TicketResource_1.ticketsRegistration,
            model: 'ticket',
            scopes: [TicketCustomerScope_1.TicketCustomerScope],
            allowedFilters: [
                'status',
                'priority',
                'category_id',
                'agent_id',
                'user_id',
                'ai_draft_status',
            ],
            allowedSorts: [
                'id',
                'createdAt',
                'updatedAt',
                'priority',
                'status',
                'subject',
            ],
            defaultSort: '-id',
            allowedSearch: ['subject', 'description', 'ai_suggested_category'],
            allowedIncludes: ['category', 'agent', 'user', 'ticket-replies'],
            fkConstraints: [
                { field: 'category_id', model: 'category' },
                { field: 'agent_id', model: 'agent' },
            ],
            allowedFields: [
                'id',
                'organizationId',
                'user_id',
                'agent_id',
                'category_id',
                'subject',
                'description',
                'priority',
                'status',
                'ai_draft_status',
                'ai_draft_content',
                'ai_draft_error',
                'ai_suggested_category',
                'ai_confidence',
                'ai_category_reasoning',
                'ai_draft_reasoning',
                'resolved_at',
                'closed_at',
                'submitted_at',
                'last_activity_at',
            ],
            computedAttributes: (record) => ({
                submitted_at: record.createdAt
                    ? new Date(record.createdAt).toISOString()
                    : null,
                last_activity_at: record.updatedAt
                    ? new Date(record.updatedAt).toISOString()
                    : null,
            }),
        },
        'ticket-replies': {
            ...TicketReplyResource_1.ticketRepliesRegistration,
            model: 'ticketReply',
            owner: 'ticket',
            scopes: [TicketReplyCustomerScope_1.TicketReplyCustomerScope],
            allowedFilters: ['ticket_id', 'user_id', 'is_internal_note'],
            allowedSorts: ['id', 'createdAt', 'updatedAt'],
            defaultSort: 'id',
            allowedIncludes: ['ticket', 'user'],
            fkConstraints: [{ field: 'ticket_id', model: 'ticket' }],
            allowedFields: [
                'id',
                'ticket_id',
                'user_id',
                'content',
                'is_internal_note',
                'submitted_at',
                'last_activity_at',
            ],
            computedAttributes: (record) => ({
                submitted_at: record.createdAt
                    ? new Date(record.createdAt).toISOString()
                    : null,
                last_activity_at: record.updatedAt
                    ? new Date(record.updatedAt).toISOString()
                    : null,
            }),
        },
        'failed-jobs': {
            ...FailedJobResource_1.failedJobsRegistration,
            model: 'failedJob',
            allowedFilters: ['queue', 'connection', 'uuid'],
            allowedSorts: ['id', 'failed_at', 'createdAt'],
            defaultSort: '-id',
            allowedSearch: ['uuid', 'queue', 'exception'],
            allowedFields: [
                'id',
                'organizationId',
                'uuid',
                'connection',
                'queue',
                'payload',
                'exception',
                'failed_at',
            ],
        },
        'database-jobs': {
            ...DatabaseJobResource_1.databaseJobsRegistration,
            model: 'databaseJob',
            allowedFilters: ['queue', 'attempts'],
            allowedSorts: ['id', 'attempts', 'created_at_epoch', 'createdAt'],
            defaultSort: '-id',
            allowedSearch: ['queue', 'payload'],
            allowedFields: [
                'id',
                'organizationId',
                'queue',
                'payload',
                'attempts',
                'reserved_at',
                'available_at',
                'created_at_epoch',
            ],
        },
    },
    routeGroups: {
        auth: {
            prefix: 'auth',
            models: [],
            skipAuth: true,
            tenant: false,
        },
        public: {
            prefix: 'health',
            models: [],
            skipAuth: true,
            tenant: false,
        },
        tenant: {
            prefix: ':organization',
            middleware: [rhino_nestjs_1.ResolveOrganizationMiddleware],
            models: '*',
        },
    },
    multiTenant: {
        enabled: true,
        organizationIdentifierColumn: 'slug',
        organizationModel: 'organization',
        userOrganizationModel: 'userRole',
    },
    auth: {
        jwtSecret: process.env.JWT_SECRET ?? 'deskpilot-secret-jwt-key-2026',
        jwtExpiresIn: '7d',
        userModel: 'user',
        emailField: 'email',
        passwordField: 'password',
    },
    invitations: {
        expiresDays: 7,
        allowedRoles: null,
    },
    nested: {
        path: 'nested',
        maxOperations: 50,
        allowedModels: null,
    },
};
//# sourceMappingURL=rhino.setup.js.map
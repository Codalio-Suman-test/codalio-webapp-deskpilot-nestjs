import { PrismaClient } from '@prisma/client';
import { ResourcePolicy, ResolveOrganizationMiddleware } from '@rhino-dev/rhino-nestjs';
import { TicketCustomerScope } from './scopes/TicketCustomerScope';
import { TicketReplyCustomerScope } from './scopes/TicketReplyCustomerScope';
export declare const prisma: PrismaClient<import("@prisma/client").Prisma.PrismaClientOptions, never, import("@prisma/client/runtime/library").DefaultArgs>;
declare class ReadOnlyAuthenticatedPolicy extends ResourcePolicy {
    viewAny(user: any): boolean;
    view(user: any): boolean;
    create(): boolean;
    update(): boolean;
    delete(): boolean;
}
export declare const rhinoConfig: {
    prismaClient: PrismaClient<import("@prisma/client").Prisma.PrismaClientOptions, never, import("@prisma/client/runtime/library").DefaultArgs>;
    models: {
        role: {
            model: string;
            policy: typeof ReadOnlyAuthenticatedPolicy;
            exceptActions: string[];
            allowedFields: string[];
        };
        organizations: {
            model: string;
            policy: typeof ReadOnlyAuthenticatedPolicy;
            exceptActions: string[];
            allowedFields: string[];
        };
        users: {
            model: string;
            policy: typeof ReadOnlyAuthenticatedPolicy;
            exceptActions: string[];
            additionalHiddenColumns: string[];
            allowedFilters: string[];
            allowedFields: string[];
        };
        categories: {
            model: string;
            allowedFilters: string[];
            allowedSorts: string[];
            defaultSort: string;
            allowedSearch: string[];
            allowedFields: string[];
            policy?: import("@nestjs/common").Type<ResourcePolicy>;
            validation?: import("zod").ZodType;
            validationStore?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            validationUpdate?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            allowedIncludes?: string[];
            exceptActions?: string[];
            paginationEnabled?: boolean;
            perPage?: number;
            softDeletes?: boolean;
            middleware?: import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[];
            actionMiddleware?: Record<string, import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[]>;
            owner?: string;
            belongsToOrganization?: boolean;
            hasAuditTrail?: boolean;
            hasUuid?: boolean;
            routeKey?: string;
            additionalHiddenColumns?: string[];
            auditExclude?: string[];
            computedAttributes?: (record: any, user: any) => Record<string, any>;
            recordComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").RecordComputedAttribute>;
            collectionComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").CollectionComputedAttribute>;
            scopes?: import("@nestjs/common").Type<any>[];
            namedScopes?: Record<string, import("@nestjs/common").Type<import("@rhino-dev/rhino-nestjs").RhinoNamedScope>>;
            defaultScope?: string;
            fkConstraints?: Array<{
                field: string;
                model: string;
            }>;
        };
        agents: {
            model: string;
            allowedFilters: string[];
            allowedSorts: string[];
            defaultSort: string;
            allowedSearch: string[];
            allowedIncludes: string[];
            allowedFields: string[];
            policy?: import("@nestjs/common").Type<ResourcePolicy>;
            validation?: import("zod").ZodType;
            validationStore?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            validationUpdate?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            exceptActions?: string[];
            paginationEnabled?: boolean;
            perPage?: number;
            softDeletes?: boolean;
            middleware?: import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[];
            actionMiddleware?: Record<string, import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[]>;
            owner?: string;
            belongsToOrganization?: boolean;
            hasAuditTrail?: boolean;
            hasUuid?: boolean;
            routeKey?: string;
            additionalHiddenColumns?: string[];
            auditExclude?: string[];
            computedAttributes?: (record: any, user: any) => Record<string, any>;
            recordComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").RecordComputedAttribute>;
            collectionComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").CollectionComputedAttribute>;
            scopes?: import("@nestjs/common").Type<any>[];
            namedScopes?: Record<string, import("@nestjs/common").Type<import("@rhino-dev/rhino-nestjs").RhinoNamedScope>>;
            defaultScope?: string;
            fkConstraints?: Array<{
                field: string;
                model: string;
            }>;
        };
        tickets: {
            model: string;
            scopes: (typeof TicketCustomerScope)[];
            allowedFilters: string[];
            allowedSorts: string[];
            defaultSort: string;
            allowedSearch: string[];
            allowedIncludes: string[];
            fkConstraints: {
                field: string;
                model: string;
            }[];
            allowedFields: string[];
            computedAttributes: (record: any) => {
                submitted_at: string | null;
                last_activity_at: string | null;
            };
            policy?: import("@nestjs/common").Type<ResourcePolicy>;
            validation?: import("zod").ZodType;
            validationStore?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            validationUpdate?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            exceptActions?: string[];
            paginationEnabled?: boolean;
            perPage?: number;
            softDeletes?: boolean;
            middleware?: import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[];
            actionMiddleware?: Record<string, import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[]>;
            owner?: string;
            belongsToOrganization?: boolean;
            hasAuditTrail?: boolean;
            hasUuid?: boolean;
            routeKey?: string;
            additionalHiddenColumns?: string[];
            auditExclude?: string[];
            recordComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").RecordComputedAttribute>;
            collectionComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").CollectionComputedAttribute>;
            namedScopes?: Record<string, import("@nestjs/common").Type<import("@rhino-dev/rhino-nestjs").RhinoNamedScope>>;
            defaultScope?: string;
        };
        'ticket-replies': {
            model: string;
            owner: string;
            scopes: (typeof TicketReplyCustomerScope)[];
            allowedFilters: string[];
            allowedSorts: string[];
            defaultSort: string;
            allowedIncludes: string[];
            fkConstraints: {
                field: string;
                model: string;
            }[];
            allowedFields: string[];
            computedAttributes: (record: any) => {
                submitted_at: string | null;
                last_activity_at: string | null;
            };
            policy?: import("@nestjs/common").Type<ResourcePolicy>;
            validation?: import("zod").ZodType;
            validationStore?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            validationUpdate?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            allowedSearch?: string[];
            exceptActions?: string[];
            paginationEnabled?: boolean;
            perPage?: number;
            softDeletes?: boolean;
            middleware?: import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[];
            actionMiddleware?: Record<string, import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[]>;
            belongsToOrganization?: boolean;
            hasAuditTrail?: boolean;
            hasUuid?: boolean;
            routeKey?: string;
            additionalHiddenColumns?: string[];
            auditExclude?: string[];
            recordComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").RecordComputedAttribute>;
            collectionComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").CollectionComputedAttribute>;
            namedScopes?: Record<string, import("@nestjs/common").Type<import("@rhino-dev/rhino-nestjs").RhinoNamedScope>>;
            defaultScope?: string;
        };
        'failed-jobs': {
            model: string;
            allowedFilters: string[];
            allowedSorts: string[];
            defaultSort: string;
            allowedSearch: string[];
            allowedFields: string[];
            policy?: import("@nestjs/common").Type<ResourcePolicy>;
            validation?: import("zod").ZodType;
            validationStore?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            validationUpdate?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            allowedIncludes?: string[];
            exceptActions?: string[];
            paginationEnabled?: boolean;
            perPage?: number;
            softDeletes?: boolean;
            middleware?: import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[];
            actionMiddleware?: Record<string, import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[]>;
            owner?: string;
            belongsToOrganization?: boolean;
            hasAuditTrail?: boolean;
            hasUuid?: boolean;
            routeKey?: string;
            additionalHiddenColumns?: string[];
            auditExclude?: string[];
            computedAttributes?: (record: any, user: any) => Record<string, any>;
            recordComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").RecordComputedAttribute>;
            collectionComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").CollectionComputedAttribute>;
            scopes?: import("@nestjs/common").Type<any>[];
            namedScopes?: Record<string, import("@nestjs/common").Type<import("@rhino-dev/rhino-nestjs").RhinoNamedScope>>;
            defaultScope?: string;
            fkConstraints?: Array<{
                field: string;
                model: string;
            }>;
        };
        'database-jobs': {
            model: string;
            allowedFilters: string[];
            allowedSorts: string[];
            defaultSort: string;
            allowedSearch: string[];
            allowedFields: string[];
            policy?: import("@nestjs/common").Type<ResourcePolicy>;
            validation?: import("zod").ZodType;
            validationStore?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            validationUpdate?: import("zod").ZodType | Record<string, import("zod").ZodType>;
            allowedIncludes?: string[];
            exceptActions?: string[];
            paginationEnabled?: boolean;
            perPage?: number;
            softDeletes?: boolean;
            middleware?: import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[];
            actionMiddleware?: Record<string, import("@nestjs/common").Type<import("@nestjs/common").NestMiddleware>[]>;
            owner?: string;
            belongsToOrganization?: boolean;
            hasAuditTrail?: boolean;
            hasUuid?: boolean;
            routeKey?: string;
            additionalHiddenColumns?: string[];
            auditExclude?: string[];
            computedAttributes?: (record: any, user: any) => Record<string, any>;
            recordComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").RecordComputedAttribute>;
            collectionComputedAttributes?: Record<string, import("@rhino-dev/rhino-nestjs").CollectionComputedAttribute>;
            scopes?: import("@nestjs/common").Type<any>[];
            namedScopes?: Record<string, import("@nestjs/common").Type<import("@rhino-dev/rhino-nestjs").RhinoNamedScope>>;
            defaultScope?: string;
            fkConstraints?: Array<{
                field: string;
                model: string;
            }>;
        };
        'user-roles': {
            model: string;
            policy: typeof import("./codalio/user-roles.policy").CodalioUserRolesPolicy;
            belongsToOrganization: boolean;
            allowedIncludes: string[];
            exceptActions: string[];
        };
    };
    routeGroups: {
        auth: {
            prefix: string;
            models: string[];
            skipAuth: boolean;
            tenant: boolean;
        };
        public: {
            prefix: string;
            models: string[];
            skipAuth: boolean;
            tenant: boolean;
        };
        tenant: {
            prefix: string;
            middleware: (typeof ResolveOrganizationMiddleware)[];
            models: "*";
        };
    };
    multiTenant: {
        enabled: boolean;
        organizationIdentifierColumn: "slug";
        organizationModel: string;
        userOrganizationModel: string;
    };
    auth: {
        jwtSecret: string;
        jwtExpiresIn: string;
        userModel: string;
        emailField: string;
        passwordField: string;
    };
    invitations: {
        expiresDays: number;
        allowedRoles: null;
    };
    nested: {
        path: string;
        maxOperations: number;
        allowedModels: null;
    };
};
export {};

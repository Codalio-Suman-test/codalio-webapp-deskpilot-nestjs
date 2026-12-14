import { type ResourceContext } from '@rhino-dev/rhino-nestjs';
export declare function requireAgentContext(req: any, permission: string): ResourceContext;
export declare function requireAdminContext(req: any): ResourceContext;
export declare function parseTicketId(raw: string | undefined): number;

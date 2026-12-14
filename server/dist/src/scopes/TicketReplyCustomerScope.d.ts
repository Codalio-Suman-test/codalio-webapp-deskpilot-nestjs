import type { RhinoScope } from '@rhino-dev/rhino-nestjs';
export declare class TicketReplyCustomerScope implements RhinoScope {
    apply(where: Record<string, any>, ctx: {
        user?: any;
        userRole?: string | null;
        organization?: any;
    }): Record<string, any>;
}

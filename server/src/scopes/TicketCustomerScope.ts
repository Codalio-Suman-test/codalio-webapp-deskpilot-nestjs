import type { RhinoScope } from '@rhino-dev/rhino-nestjs';

/**
 * Restricts customer-role queries on tickets so customers only see their own tickets (AC-4.4).
 */
export class TicketCustomerScope implements RhinoScope {
  apply(
    where: Record<string, any>,
    ctx: { user?: any; userRole?: string | null; organization?: any },
  ): Record<string, any> {
    if (ctx.userRole === 'customer' && ctx.user?.id != null) {
      return {
        ...where,
        user_id: ctx.user.id,
      };
    }
    return where;
  }
}

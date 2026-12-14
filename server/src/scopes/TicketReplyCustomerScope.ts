import type { RhinoScope } from '@rhino-dev/rhino-nestjs';

/**
 * Restricts customer-role queries on ticket-replies so customers never see internal agent notes
 * or replies belonging to another customer's tickets (AC-4.4).
 */
export class TicketReplyCustomerScope implements RhinoScope {
  apply(
    where: Record<string, any>,
    ctx: { user?: any; userRole?: string | null; organization?: any },
  ): Record<string, any> {
    if (ctx.userRole === 'customer' && ctx.user?.id != null) {
      return {
        ...where,
        is_internal_note: false,
        ticket: {
          ...(where.ticket ?? {}),
          user_id: ctx.user.id,
        },
      };
    }
    return where;
  }
}

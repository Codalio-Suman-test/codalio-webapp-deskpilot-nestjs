"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketReplyCustomerScope = void 0;
class TicketReplyCustomerScope {
    apply(where, ctx) {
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
exports.TicketReplyCustomerScope = TicketReplyCustomerScope;
//# sourceMappingURL=TicketReplyCustomerScope.js.map
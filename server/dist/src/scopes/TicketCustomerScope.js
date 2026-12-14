"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketCustomerScope = void 0;
class TicketCustomerScope {
    apply(where, ctx) {
        if (ctx.userRole === 'customer' && ctx.user?.id != null) {
            return {
                ...where,
                user_id: ctx.user.id,
            };
        }
        return where;
    }
}
exports.TicketCustomerScope = TicketCustomerScope;
//# sourceMappingURL=TicketCustomerScope.js.map
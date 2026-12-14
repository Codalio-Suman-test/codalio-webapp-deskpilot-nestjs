"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketReplyPolicy = void 0;
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
class TicketReplyPolicy extends rhino_nestjs_1.ResourcePolicy {
    resourceSlug = 'ticket-replies';
    permittedAttributesForShow(user, org) {
        if (this.hasRole(user, 'admin', org) ||
            this.hasRole(user, 'agent', org) ||
            this.hasRole(user, 'customer', org)) {
            return ['*'];
        }
        return ['*'];
    }
    hiddenAttributesForShow(user, org) {
        return [];
    }
    permittedAttributesForCreate(user, org) {
        if (this.hasRole(user, 'admin', org) ||
            this.hasRole(user, 'agent', org)) {
            return ['ticket_id', 'user_id', 'content', 'is_internal_note'];
        }
        if (this.hasRole(user, 'customer', org)) {
            return ['ticket_id', 'user_id', 'content'];
        }
        return ['ticket_id', 'user_id', 'content', 'is_internal_note'];
    }
    permittedAttributesForUpdate(user, org) {
        if (this.hasRole(user, 'admin', org) ||
            this.hasRole(user, 'agent', org)) {
            return ['content', 'is_internal_note'];
        }
        return ['content', 'is_internal_note'];
    }
}
exports.TicketReplyPolicy = TicketReplyPolicy;
//# sourceMappingURL=TicketReplyPolicy.js.map
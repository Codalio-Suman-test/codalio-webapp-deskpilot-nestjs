"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketPolicy = void 0;
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
class TicketPolicy extends rhino_nestjs_1.ResourcePolicy {
    resourceSlug = 'tickets';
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
        if (this.hasRole(user, 'admin', org)) {
            return [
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
            ];
        }
        if (this.hasRole(user, 'agent', org)) {
            return [
                'user_id',
                'agent_id',
                'category_id',
                'subject',
                'description',
                'priority',
                'status',
            ];
        }
        if (this.hasRole(user, 'customer', org)) {
            return ['user_id', 'subject', 'description', 'priority', 'category_id'];
        }
        return [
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
        ];
    }
    permittedAttributesForUpdate(user, org) {
        if (this.hasRole(user, 'admin', org)) {
            return [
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
            ];
        }
        if (this.hasRole(user, 'agent', org)) {
            return [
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
            ];
        }
        return [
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
        ];
    }
}
exports.TicketPolicy = TicketPolicy;
//# sourceMappingURL=TicketPolicy.js.map
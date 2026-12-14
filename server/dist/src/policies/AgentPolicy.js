"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentPolicy = void 0;
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
class AgentPolicy extends rhino_nestjs_1.ResourcePolicy {
    resourceSlug = 'agents';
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
            return ['user_id', 'name', 'is_active'];
        }
        return ['user_id', 'name', 'is_active'];
    }
    permittedAttributesForUpdate(user, org) {
        if (this.hasRole(user, 'admin', org)) {
            return ['user_id', 'name', 'is_active'];
        }
        return ['user_id', 'name', 'is_active'];
    }
}
exports.AgentPolicy = AgentPolicy;
//# sourceMappingURL=AgentPolicy.js.map
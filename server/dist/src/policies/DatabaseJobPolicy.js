"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseJobPolicy = void 0;
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
class DatabaseJobPolicy extends rhino_nestjs_1.ResourcePolicy {
    resourceSlug = 'database-jobs';
    permittedAttributesForShow(user, org) {
        if (this.hasRole(user, 'admin', org) ||
            this.hasRole(user, 'agent', org)) {
            return ['*'];
        }
        return ['*'];
    }
    hiddenAttributesForShow(user, org) {
        return [];
    }
    permittedAttributesForCreate(user, org) {
        if (this.hasRole(user, 'admin', org)) {
            return ['queue', 'payload', 'attempts', 'reserved_at', 'available_at', 'created_at_epoch'];
        }
        return ['queue', 'payload', 'attempts', 'reserved_at', 'available_at', 'created_at_epoch'];
    }
    permittedAttributesForUpdate(user, org) {
        if (this.hasRole(user, 'admin', org)) {
            return ['queue', 'payload', 'attempts', 'reserved_at', 'available_at', 'created_at_epoch'];
        }
        return ['queue', 'payload', 'attempts', 'reserved_at', 'available_at', 'created_at_epoch'];
    }
}
exports.DatabaseJobPolicy = DatabaseJobPolicy;
//# sourceMappingURL=DatabaseJobPolicy.js.map
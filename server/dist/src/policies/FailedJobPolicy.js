"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FailedJobPolicy = void 0;
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
class FailedJobPolicy extends rhino_nestjs_1.ResourcePolicy {
    resourceSlug = 'failed-jobs';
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
            return ['uuid', 'connection', 'queue', 'payload', 'exception', 'failed_at'];
        }
        return ['uuid', 'connection', 'queue', 'payload', 'exception', 'failed_at'];
    }
    permittedAttributesForUpdate(user, org) {
        if (this.hasRole(user, 'admin', org)) {
            return ['uuid', 'connection', 'queue', 'payload', 'exception', 'failed_at'];
        }
        return ['uuid', 'connection', 'queue', 'payload', 'exception', 'failed_at'];
    }
}
exports.FailedJobPolicy = FailedJobPolicy;
//# sourceMappingURL=FailedJobPolicy.js.map
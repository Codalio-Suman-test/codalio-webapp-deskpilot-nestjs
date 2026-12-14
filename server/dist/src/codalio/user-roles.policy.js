"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodalioUserRolesPolicy = void 0;
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
class CodalioUserRolesPolicy extends rhino_nestjs_1.ResourcePolicy {
    viewAny() {
        return true;
    }
    view() {
        return true;
    }
    create() {
        return false;
    }
    update() {
        return false;
    }
    delete() {
        return false;
    }
    viewTrashed() {
        return false;
    }
    restore() {
        return false;
    }
    forceDelete() {
        return false;
    }
    permittedAttributesForShow() {
        return ['id', 'userId', 'organizationId', 'roleId', 'role'];
    }
    permittedAttributesForCreate() {
        return [];
    }
    permittedAttributesForUpdate() {
        return [];
    }
}
exports.CodalioUserRolesPolicy = CodalioUserRolesPolicy;
//# sourceMappingURL=user-roles.policy.js.map
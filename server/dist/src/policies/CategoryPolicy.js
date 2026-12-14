"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryPolicy = void 0;
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
class CategoryPolicy extends rhino_nestjs_1.ResourcePolicy {
    resourceSlug = 'categories';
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
            return ['name', 'slug', 'description', 'is_active'];
        }
        return ['name', 'slug', 'description', 'is_active'];
    }
    permittedAttributesForUpdate(user, org) {
        if (this.hasRole(user, 'admin', org)) {
            return ['name', 'slug', 'description', 'is_active'];
        }
        return ['name', 'slug', 'description', 'is_active'];
    }
}
exports.CategoryPolicy = CategoryPolicy;
//# sourceMappingURL=CategoryPolicy.js.map
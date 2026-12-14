"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.codalioModels = void 0;
const user_roles_policy_1 = require("./user-roles.policy");
exports.codalioModels = {
    'user-roles': {
        model: 'userRole',
        policy: user_roles_policy_1.CodalioUserRolesPolicy,
        belongsToOrganization: true,
        allowedIncludes: ['role'],
        exceptActions: ['store', 'update', 'destroy'],
    },
};
//# sourceMappingURL=rhino.models.js.map
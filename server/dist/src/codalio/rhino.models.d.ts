import { CodalioUserRolesPolicy } from './user-roles.policy';
export declare const codalioModels: {
    'user-roles': {
        model: string;
        policy: typeof CodalioUserRolesPolicy;
        belongsToOrganization: boolean;
        allowedIncludes: string[];
        exceptActions: string[];
    };
};

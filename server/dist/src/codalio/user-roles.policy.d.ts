import { ResourcePolicy } from '@rhino-dev/rhino-nestjs';
export declare class CodalioUserRolesPolicy extends ResourcePolicy {
    viewAny(): boolean;
    view(): boolean;
    create(): boolean;
    update(): boolean;
    delete(): boolean;
    viewTrashed(): boolean;
    restore(): boolean;
    forceDelete(): boolean;
    permittedAttributesForShow(): string[];
    permittedAttributesForCreate(): string[];
    permittedAttributesForUpdate(): string[];
}

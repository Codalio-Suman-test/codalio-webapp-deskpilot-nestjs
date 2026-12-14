import { ResourcePolicy } from '@rhino-dev/rhino-nestjs';
export declare class DatabaseJobPolicy extends ResourcePolicy {
    resourceSlug: string;
    permittedAttributesForShow(user: any, org?: any): string[];
    hiddenAttributesForShow(user: any, org?: any): string[];
    permittedAttributesForCreate(user: any, org?: any): string[];
    permittedAttributesForUpdate(user: any, org?: any): string[];
}

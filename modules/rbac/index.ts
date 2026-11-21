export interface Role { id: string; name: string }
export interface Permission { resource: string; action: string }
export interface AuthorizationPolicy { can(subjectId: string, permission: Permission, resourceId?: string): Promise<boolean> }

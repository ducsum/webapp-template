export interface AuditEvent { actorId: string; action: string; resourceType: string; resourceId: string; occurredAt: Date; metadata?: Record<string, unknown> }
export interface AuditWriter { append(event: AuditEvent): Promise<void> }

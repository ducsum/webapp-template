export interface AuthUser { id: string; email: string; displayName?: string }
export interface AuthSession { userId: string; expiresAt: Date }
export interface AuthProvider { authenticate(input: unknown): Promise<{ user: AuthUser; session: AuthSession }>; revoke(sessionId: string): Promise<void> }

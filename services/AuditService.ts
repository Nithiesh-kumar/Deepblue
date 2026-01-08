export interface AuditLog {
    id: string;
    timestamp: Date;
    action: string;
    userId: string;
    details: string;
    severity: 'info' | 'warning' | 'critical';
}

class AuditService {
    private logs: AuditLog[] = [];

    public log(action: string, userId: string, details: string, severity: 'info' | 'warning' | 'critical' = 'info') {
        const entry: AuditLog = {
            id: `AUD-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: new Date(),
            action,
            userId,
            details,
            severity
        };
        
        this.logs.unshift(entry);
        console.log(`[AUDIT] [${severity.toUpperCase()}] ${action}: ${details} (User: ${userId})`);
        
        // In a real app, this would be securely sent to a separate immutable log store
        this.persistLog(entry);
    }

    private async persistLog(entry: AuditLog) {
        // Mock persistence
        try {
            // We could store in a separate IDB store here
        } catch (e) {
            console.error("Failed to persist audit log", e);
        }
    }

    public getRecentLogs(limit: number = 20): AuditLog[] {
        return this.logs.slice(0, limit);
    }
}

export const auditService = new AuditService();

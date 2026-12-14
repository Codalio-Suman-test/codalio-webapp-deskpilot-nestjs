export declare class HealthController {
    static simulateDbFailure: boolean;
    check(simulateFailure?: string): Promise<{
        status: string;
        timestamp: string;
        database: {
            connected: boolean;
            status: string;
            driver: string;
            migrations: string;
            migration_status: string;
            latency_ms: number;
        };
        queue: {
            driver: string;
            status: string;
            worker_status: string;
            pending_jobs: number;
            failed_jobs: number;
            max_attempts_seen: number;
            latest_exception: string | null;
        };
    }>;
}
export declare class HealthModule {
}

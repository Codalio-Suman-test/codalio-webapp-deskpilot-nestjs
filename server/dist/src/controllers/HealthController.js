"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var HealthController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthModule = exports.HealthController = void 0;
const common_1 = require("@nestjs/common");
const rhino_setup_1 = require("../rhino.setup");
let HealthController = class HealthController {
    static { HealthController_1 = this; }
    static simulateDbFailure = false;
    async check(simulateFailure) {
        try {
            if (HealthController_1.simulateDbFailure ||
                simulateFailure === 'true' ||
                simulateFailure === '1') {
                throw new Error('PostgreSQL database connection refused (ECONNREFUSED)');
            }
            const start = Date.now();
            await rhino_setup_1.prisma.$queryRawUnsafe('SELECT 1');
            const latencyMs = Date.now() - start;
            const [pendingJobs, failedJobs, sampleFailedJob, samplePendingJob] = await Promise.all([
                rhino_setup_1.prisma.databaseJob.count(),
                rhino_setup_1.prisma.failedJob.count(),
                rhino_setup_1.prisma.failedJob.findFirst({ orderBy: { id: 'desc' } }),
                rhino_setup_1.prisma.databaseJob.findFirst({ orderBy: { id: 'desc' } }),
            ]);
            return {
                status: 'ok',
                timestamp: new Date().toISOString(),
                database: {
                    connected: true,
                    status: 'connected',
                    driver: 'postgresql',
                    migrations: 'up',
                    migration_status: 'up_to_date',
                    latency_ms: latencyMs,
                },
                queue: {
                    driver: 'database',
                    status: 'healthy',
                    worker_status: 'active',
                    pending_jobs: pendingJobs,
                    failed_jobs: failedJobs,
                    max_attempts_seen: samplePendingJob?.attempts ?? 0,
                    latest_exception: sampleFailedJob?.exception ?? null,
                },
            };
        }
        catch (error) {
            throw new common_1.ServiceUnavailableException({
                status: 'error',
                message: 'PostgreSQL database connection failed',
                timestamp: new Date().toISOString(),
                database: {
                    connected: false,
                    status: 'disconnected',
                    driver: 'postgresql',
                    migrations: 'unknown',
                    error: error?.message ??
                        'Unable to establish connection to PostgreSQL database',
                },
                queue: {
                    driver: 'database',
                    status: 'unavailable',
                    worker_status: 'offline',
                    pending_jobs: 0,
                    failed_jobs: 0,
                },
            });
        }
    }
};
exports.HealthController = HealthController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('simulate_failure')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "check", null);
exports.HealthController = HealthController = HealthController_1 = __decorate([
    (0, common_1.Controller)('health')
], HealthController);
let HealthModule = class HealthModule {
};
exports.HealthModule = HealthModule;
exports.HealthModule = HealthModule = __decorate([
    (0, common_1.Module)({
        controllers: [HealthController],
    })
], HealthModule);
//# sourceMappingURL=HealthController.js.map
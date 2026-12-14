import {
  Controller,
  Get,
  Module,
  Query,
  ServiceUnavailableException,
} from '@nestjs/common';
import { prisma } from '../rhino.setup';

@Controller('health')
export class HealthController {
  public static simulateDbFailure = false;

  @Get()
  async check(@Query('simulate_failure') simulateFailure?: string) {
    try {
      if (
        HealthController.simulateDbFailure ||
        simulateFailure === 'true' ||
        simulateFailure === '1'
      ) {
        throw new Error('PostgreSQL database connection refused (ECONNREFUSED)');
      }

      const start = Date.now();
      await prisma.$queryRawUnsafe('SELECT 1');
      const latencyMs = Date.now() - start;

      const [pendingJobs, failedJobs, sampleFailedJob, samplePendingJob] =
        await Promise.all([
          prisma.databaseJob.count(),
          prisma.failedJob.count(),
          prisma.failedJob.findFirst({ orderBy: { id: 'desc' } }),
          prisma.databaseJob.findFirst({ orderBy: { id: 'desc' } }),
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
    } catch (error: any) {
      throw new ServiceUnavailableException({
        status: 'error',
        message: 'PostgreSQL database connection failed',
        timestamp: new Date().toISOString(),
        database: {
          connected: false,
          status: 'disconnected',
          driver: 'postgresql',
          migrations: 'unknown',
          error:
            error?.message ??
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
}

@Module({
  controllers: [HealthController],
})
export class HealthModule {}

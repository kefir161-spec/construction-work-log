import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  createWorkLogEntrySchema,
  updateWorkLogEntrySchema,
  workLogQuerySchema,
  workLogStatsQuerySchema,
} from '@journal/shared';
import { workLogService } from './work-log.service.js';

const idParamsSchema = z.object({ id: z.string().uuid('Некорректный идентификатор') });

export async function workLogRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/work-log', async (request) => {
    const query = workLogQuerySchema.parse(request.query);
    return workLogService.list(query);
  });

  app.get('/api/work-log/stats', async (request) => {
    const query = workLogStatsQuerySchema.parse(request.query);
    return workLogService.stats(query);
  });

  app.get('/api/work-log/performers', async () => {
    return workLogService.listPerformers();
  });

  app.get('/api/work-log/by-performer', async (request) => {
    const query = workLogStatsQuerySchema.parse(request.query);
    return workLogService.byPerformer(query);
  });

  app.get('/api/work-log/:id', async (request) => {
    const { id } = idParamsSchema.parse(request.params);
    return workLogService.getById(id);
  });

  app.post('/api/work-log', async (request, reply) => {
    const input = createWorkLogEntrySchema.parse(request.body);
    const created = await workLogService.create(input);
    return reply.status(201).send(created);
  });

  app.patch('/api/work-log/:id', async (request) => {
    const { id } = idParamsSchema.parse(request.params);
    const input = updateWorkLogEntrySchema.parse(request.body);
    return workLogService.update(id, input);
  });

  app.delete('/api/work-log/:id', async (request, reply) => {
    const { id } = idParamsSchema.parse(request.params);
    await workLogService.remove(id);
    return reply.status(204).send();
  });
}

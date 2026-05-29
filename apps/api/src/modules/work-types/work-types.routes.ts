import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { createWorkTypeSchema, updateWorkTypeSchema } from '@journal/shared';
import { workTypesService } from './work-types.service.js';

const idParamsSchema = z.object({ id: z.string().uuid('Некорректный идентификатор') });

export async function workTypesRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/work-types', async () => {
    return workTypesService.list();
  });

  app.post('/api/work-types', async (request, reply) => {
    const input = createWorkTypeSchema.parse(request.body);
    const created = await workTypesService.create(input);
    return reply.status(201).send(created);
  });

  app.patch('/api/work-types/:id', async (request) => {
    const { id } = idParamsSchema.parse(request.params);
    const input = updateWorkTypeSchema.parse(request.body);
    return workTypesService.update(id, input);
  });

  app.delete('/api/work-types/:id', async (request, reply) => {
    const { id } = idParamsSchema.parse(request.params);
    await workTypesService.remove(id);
    return reply.status(204).send();
  });
}

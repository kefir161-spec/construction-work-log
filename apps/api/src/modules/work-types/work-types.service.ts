import type { WorkType as PrismaWorkType } from '@prisma/client';
import type {
  CreateWorkTypeInput,
  UpdateWorkTypeInput,
  WorkType,
} from '@journal/shared';
import { prisma } from '../../lib/prisma.js';
import { ConflictError, NotFoundError } from '../../lib/errors.js';

function toDto(workType: PrismaWorkType): WorkType {
  return {
    id: workType.id,
    name: workType.name,
    unit: workType.unit,
    createdAt: workType.createdAt.toISOString(),
    updatedAt: workType.updatedAt.toISOString(),
  };
}

export const workTypesService = {
  async list(): Promise<WorkType[]> {
    const items = await prisma.workType.findMany({ orderBy: { name: 'asc' } });
    return items.map(toDto);
  },

  async create(input: CreateWorkTypeInput): Promise<WorkType> {
    const existing = await prisma.workType.findUnique({ where: { name: input.name } });
    if (existing) {
      throw new ConflictError('Вид работ с таким наименованием уже существует');
    }
    const created = await prisma.workType.create({ data: input });
    return toDto(created);
  },

  async update(id: string, input: UpdateWorkTypeInput): Promise<WorkType> {
    await this.ensureExists(id);

    if (input.name) {
      const duplicate = await prisma.workType.findFirst({
        where: { name: input.name, NOT: { id } },
      });
      if (duplicate) {
        throw new ConflictError('Вид работ с таким наименованием уже существует');
      }
    }

    const updated = await prisma.workType.update({ where: { id }, data: input });
    return toDto(updated);
  },

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);

    const usageCount = await prisma.workLogEntry.count({ where: { workTypeId: id } });
    if (usageCount > 0) {
      throw new ConflictError(
        'Этот вид работ используется в журнале и не может быть удалён',
      );
    }

    await prisma.workType.delete({ where: { id } });
  },

  async ensureExists(id: string): Promise<void> {
    const found = await prisma.workType.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundError('Вид работ не найден');
    }
  },
};

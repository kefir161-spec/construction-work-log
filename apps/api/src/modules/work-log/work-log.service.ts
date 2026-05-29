import type { Prisma, WorkLogEntry as PrismaWorkLogEntry, WorkType } from '@prisma/client';
import type {
  CreateWorkLogEntryInput,
  PaginatedWorkLog,
  PerformerRole,
  PerformerSummary,
  UpdateWorkLogEntryInput,
  WorkLogEntry,
  WorkLogQuery,
  WorkLogStats,
  WorkLogStatsQuery,
} from '@journal/shared';
import { prisma } from '../../lib/prisma.js';
import { NotFoundError } from '../../lib/errors.js';
import { workTypesService } from '../work-types/work-types.service.js';

type EntryWithType = PrismaWorkLogEntry & { workType: WorkType };

/** Преобразует доменную модель Prisma в DTO для frontend. */
function toDto(entry: EntryWithType): WorkLogEntry {
  return {
    id: entry.id,
    // workDate хранится как DATE — отдаём в формате YYYY-MM-DD.
    workDate: entry.workDate.toISOString().slice(0, 10),
    workTypeId: entry.workTypeId,
    workType: {
      id: entry.workType.id,
      name: entry.workType.name,
      unit: entry.workType.unit,
      createdAt: entry.workType.createdAt.toISOString(),
      updatedAt: entry.workType.updatedAt.toISOString(),
    },
    volume: entry.volume.toNumber(),
    performerFullName: entry.performerFullName,
    performerRole: entry.performerRole,
    comment: entry.comment,
    createdAt: entry.createdAt.toISOString(),
    updatedAt: entry.updatedAt.toISOString(),
  };
}

/** Преобразует YYYY-MM-DD в начало суток UTC (тип Prisma DATE). */
function toUtcDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function buildWhere(query: WorkLogStatsQuery): Prisma.WorkLogEntryWhereInput {
  const where: Prisma.WorkLogEntryWhereInput = {};

  if (query.dateFrom || query.dateTo) {
    where.workDate = {};
    if (query.dateFrom) where.workDate.gte = toUtcDate(query.dateFrom);
    if (query.dateTo) where.workDate.lte = toUtcDate(query.dateTo);
  }

  if (query.workTypeId) {
    where.workTypeId = query.workTypeId;
  }

  return where;
}

export const workLogService = {
  async list(query: WorkLogQuery): Promise<PaginatedWorkLog> {
    const where = buildWhere(query);
    const skip = (query.page - 1) * query.limit;

    const [total, items] = await Promise.all([
      prisma.workLogEntry.count({ where }),
      prisma.workLogEntry.findMany({
        where,
        include: { workType: true },
        orderBy: { [query.sortBy]: query.sortOrder },
        skip,
        take: query.limit,
      }),
    ]);

    return {
      data: items.map(toDto),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  /** Уникальные ФИО исполнителей из журнала (для автодополнения в форме). */
  async listPerformers(): Promise<string[]> {
    const rows = await prisma.workLogEntry.findMany({
      distinct: ['performerFullName'],
      select: { performerFullName: true },
      orderBy: { performerFullName: 'asc' },
    });
    return rows.map((r) => r.performerFullName);
  },

  async stats(query: WorkLogStatsQuery): Promise<WorkLogStats> {
    const where = buildWhere(query);

    const [totalEntries, entries] = await Promise.all([
      prisma.workLogEntry.count({ where }),
      prisma.workLogEntry.findMany({
        where,
        include: { workType: true },
        orderBy: { workDate: 'desc' },
      }),
    ]);

    // Суммируем объём раздельно по единицам измерения —
    // складывать м² и кг в одно число некорректно.
    const volumeByUnitMap = new Map<string, number>();
    const performerSet = new Set<string>();
    for (const entry of entries) {
      const unit = entry.workType.unit;
      volumeByUnitMap.set(unit, (volumeByUnitMap.get(unit) ?? 0) + entry.volume.toNumber());
      performerSet.add(entry.performerFullName);
    }

    return {
      totalEntries,
      performersCount: performerSet.size,
      lastWorkDate: entries.length ? entries[0].workDate.toISOString().slice(0, 10) : null,
      volumeByUnit: [...volumeByUnitMap.entries()].map(([unit, total]) => ({ unit, total })),
    };
  },

  /**
   * Сводка по исполнителям: для каждого — объём по единицам и разбивка
   * по видам работ. Позволяет «провалиться» в конкретного исполнителя.
   */
  async byPerformer(query: WorkLogStatsQuery): Promise<PerformerSummary[]> {
    const where = buildWhere(query);

    const entries = await prisma.workLogEntry.findMany({
      where,
      include: { workType: true },
      orderBy: { workDate: 'desc' },
    });

    interface Acc {
      performerFullName: string;
      roles: Set<PerformerRole>;
      totalEntries: number;
      lastWorkDate: string | null;
      volumeByUnit: Map<string, number>;
      workTypes: Map<string, { name: string; unit: string; total: number; entries: number }>;
    }

    const byName = new Map<string, Acc>();

    for (const entry of entries) {
      let acc = byName.get(entry.performerFullName);
      if (!acc) {
        acc = {
          performerFullName: entry.performerFullName,
          roles: new Set(),
          totalEntries: 0,
          lastWorkDate: null,
          volumeByUnit: new Map(),
          workTypes: new Map(),
        };
        byName.set(entry.performerFullName, acc);
      }

      const volume = entry.volume.toNumber();
      const unit = entry.workType.unit;
      const workDate = entry.workDate.toISOString().slice(0, 10);

      acc.roles.add(entry.performerRole);
      acc.totalEntries += 1;
      if (!acc.lastWorkDate || workDate > acc.lastWorkDate) acc.lastWorkDate = workDate;
      acc.volumeByUnit.set(unit, (acc.volumeByUnit.get(unit) ?? 0) + volume);

      const wt = acc.workTypes.get(entry.workTypeId);
      if (wt) {
        wt.total += volume;
        wt.entries += 1;
      } else {
        acc.workTypes.set(entry.workTypeId, {
          name: entry.workType.name,
          unit,
          total: volume,
          entries: 1,
        });
      }
    }

    return [...byName.values()]
      .map((acc) => ({
        performerFullName: acc.performerFullName,
        roles: [...acc.roles],
        totalEntries: acc.totalEntries,
        lastWorkDate: acc.lastWorkDate,
        volumeByUnit: [...acc.volumeByUnit.entries()].map(([unit, total]) => ({ unit, total })),
        workTypes: [...acc.workTypes.entries()]
          .map(([workTypeId, wt]) => ({ workTypeId, ...wt }))
          .sort((a, b) => b.entries - a.entries),
      }))
      .sort((a, b) => b.totalEntries - a.totalEntries);
  },

  async getById(id: string): Promise<WorkLogEntry> {
    const entry = await prisma.workLogEntry.findUnique({
      where: { id },
      include: { workType: true },
    });
    if (!entry) {
      throw new NotFoundError('Запись журнала не найдена');
    }
    return toDto(entry);
  },

  async create(input: CreateWorkLogEntryInput): Promise<WorkLogEntry> {
    // Гарантируем, что выбранный вид работ существует (понятная 404 вместо FK-ошибки).
    await workTypesService.ensureExists(input.workTypeId);

    const created = await prisma.workLogEntry.create({
      data: {
        workDate: toUtcDate(input.workDate),
        workTypeId: input.workTypeId,
        volume: input.volume,
        performerFullName: input.performerFullName,
        performerRole: input.performerRole,
        comment: input.comment ?? null,
      },
      include: { workType: true },
    });
    return toDto(created);
  },

  async update(id: string, input: UpdateWorkLogEntryInput): Promise<WorkLogEntry> {
    await this.ensureExists(id);
    if (input.workTypeId) {
      await workTypesService.ensureExists(input.workTypeId);
    }

    const data: Prisma.WorkLogEntryUpdateInput = {};
    if (input.workDate !== undefined) data.workDate = toUtcDate(input.workDate);
    if (input.workTypeId !== undefined) data.workType = { connect: { id: input.workTypeId } };
    if (input.volume !== undefined) data.volume = input.volume;
    if (input.performerFullName !== undefined) data.performerFullName = input.performerFullName;
    if (input.performerRole !== undefined) data.performerRole = input.performerRole;
    if (input.comment !== undefined) data.comment = input.comment ?? null;

    const updated = await prisma.workLogEntry.update({
      where: { id },
      data,
      include: { workType: true },
    });
    return toDto(updated);
  },

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);
    await prisma.workLogEntry.delete({ where: { id } });
  },

  async ensureExists(id: string): Promise<void> {
    const found = await prisma.workLogEntry.findUnique({ where: { id }, select: { id: true } });
    if (!found) {
      throw new NotFoundError('Запись журнала не найдена');
    }
  },
};

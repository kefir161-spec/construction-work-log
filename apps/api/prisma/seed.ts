import { PrismaClient, type PerformerRole } from '@prisma/client';

const prisma = new PrismaClient();

const WORK_TYPES: Array<{ name: string; unit: string }> = [
  { name: 'Кладка перегородок', unit: 'м²' },
  { name: 'Монтаж опалубки', unit: 'м²' },
  { name: 'Бетонирование', unit: 'м³' },
  { name: 'Армирование', unit: 'кг' },
  { name: 'Демонтаж', unit: 'м²' },
  { name: 'Штукатурные работы', unit: 'м²' },
  { name: 'Укладка плитки', unit: 'м²' },
  { name: 'Монтаж инженерных сетей', unit: 'п.м.' },
];

/** Возвращает дату со смещением в днях от сегодняшнего дня (без времени). */
function dateOffset(days: number): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

async function main(): Promise<void> {
  console.log('🌱 Сидирование справочника видов работ...');

  for (const wt of WORK_TYPES) {
    await prisma.workType.upsert({
      where: { name: wt.name },
      update: { unit: wt.unit },
      create: wt,
    });
  }

  const types = await prisma.workType.findMany();
  const byName = new Map(types.map((t) => [t.name, t]));

  // Сид записей выполняем только если журнал пуст,
  // чтобы повторный запуск не плодил дубликаты.
  const existingEntries = await prisma.workLogEntry.count();
  if (existingEntries > 0) {
    console.log(`ℹ️  В журнале уже есть ${existingEntries} записей — пропускаем сид записей.`);
    console.log('✅ Готово.');
    return;
  }

  console.log('🌱 Сидирование тестовых записей журнала...');

  const entries: Array<{
    workDate: Date;
    workTypeName: string;
    volume: string;
    performerFullName: string;
    performerRole: PerformerRole;
    comment: string | null;
  }> = [
    {
      workDate: dateOffset(-5),
      workTypeName: 'Демонтаж',
      volume: '48.500',
      performerFullName: 'Иванов Иван Иванович',
      performerRole: 'BRIGADIER',
      comment: 'Демонтаж старых перегородок на 2 этаже',
    },
    {
      workDate: dateOffset(-4),
      workTypeName: 'Армирование',
      volume: '1250.000',
      performerFullName: 'Петров Пётр Петрович',
      performerRole: 'WORKER',
      comment: null,
    },
    {
      workDate: dateOffset(-3),
      workTypeName: 'Монтаж опалубки',
      volume: '76.250',
      performerFullName: 'Сидоров Алексей Николаевич',
      performerRole: 'BRIGADIER',
      comment: 'Опалубка под монолитную плиту перекрытия',
    },
    {
      workDate: dateOffset(-2),
      workTypeName: 'Бетонирование',
      volume: '32.000',
      performerFullName: 'ООО «СтройМонолит»',
      performerRole: 'CONTRACTOR',
      comment: 'Бетон М300, поставка миксерами',
    },
    {
      workDate: dateOffset(-1),
      workTypeName: 'Кладка перегородок',
      volume: '94.700',
      performerFullName: 'Кузнецов Дмитрий Сергеевич',
      performerRole: 'WORKER',
      comment: 'Газобетонные блоки 100 мм',
    },
    {
      workDate: dateOffset(0),
      workTypeName: 'Штукатурные работы',
      volume: '120.000',
      performerFullName: 'Смирнов Олег Викторович',
      performerRole: 'WORKER',
      comment: 'Машинная штукатурка стен',
    },
  ];

  for (const entry of entries) {
    const workType = byName.get(entry.workTypeName);
    if (!workType) continue;

    await prisma.workLogEntry.create({
      data: {
        workDate: entry.workDate,
        workTypeId: workType.id,
        volume: entry.volume,
        performerFullName: entry.performerFullName,
        performerRole: entry.performerRole,
        comment: entry.comment,
      },
    });
  }

  console.log(`✅ Создано видов работ: ${types.length}, записей журнала: ${entries.length}.`);
}

main()
  .catch((error) => {
    console.error('❌ Ошибка сидирования:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

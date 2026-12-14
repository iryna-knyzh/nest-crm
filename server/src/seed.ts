import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/** Idempotent demo data: safe to run on every deploy. */
async function main() {
  if (await prisma.user.count()) {
    console.log('Seed skipped: users already exist');
    return;
  }
  const hash = (p: string) => bcrypt.hash(p, 10);
  const admin = await prisma.user.create({
    data: { email: 'admin@demo.ua', name: 'Олена Адмін', role: 'ADMIN', passwordHash: await hash('demo1234') },
  });
  const manager = await prisma.user.create({
    data: { email: 'manager@demo.ua', name: 'Тарас Менеджер', role: 'MANAGER', passwordHash: await hash('demo1234') },
  });

  const clients = [
    { name: 'ТОВ "Зерно Півдня"', type: 'COMPANY', status: 'ACTIVE', edrpou: '41234567', email: 'office@zerno.ua', phone: '+380612345678', source: 'website', ownerId: manager.id },
    { name: 'ФОП Коваленко І.П.', type: 'PERSON', status: 'LEAD', edrpou: '3123456789', phone: '+380671112233', source: 'phone', ownerId: manager.id },
    { name: 'КП "Міськсвітло"', type: 'COMPANY', status: 'LEAD', edrpou: '03345678', email: 'info@svitlo.gov.ua', source: 'tender', ownerId: admin.id },
    { name: 'ТОВ "Логістик Плюс"', type: 'COMPANY', status: 'ACTIVE', edrpou: '40987654', email: 'hello@logplus.ua', source: 'referral', ownerId: admin.id },
    { name: 'Марія Шевчук', type: 'PERSON', status: 'ARCHIVED', email: 'maria@ukr.net', source: 'website', ownerId: manager.id },
    { name: 'ГО "Цифрова громада"', type: 'COMPANY', status: 'LEAD', edrpou: '44556677', email: 'team@dgromada.org', source: 'website', ownerId: manager.id },
  ] as const;

  const created = [];
  for (const c of clients) created.push(await prisma.client.create({ data: c }));

  const day = 24 * 3600 * 1000;
  const deals = [
    { title: 'CRM для відділу продажів', amount: 180000, currency: 'UAH', stage: 'NEGOTIATION', clientId: created[0].id, ownerId: manager.id },
    { title: 'Інтеграція з Дія.Підпис', amount: 4500, currency: 'USD', stage: 'PROPOSAL', clientId: created[2].id, ownerId: admin.id },
    { title: 'Мобільний застосунок трекінгу', amount: 12000, currency: 'EUR', stage: 'QUALIFIED', clientId: created[3].id, ownerId: admin.id },
    { title: 'Лендинг для ФОП', amount: 15000, currency: 'UAH', stage: 'NEW', clientId: created[1].id, ownerId: manager.id },
    { title: 'Портал звернень громадян', amount: 9000, currency: 'USD', stage: 'NEW', clientId: created[5].id, ownerId: manager.id },
    { title: 'Підтримка сайту 2026', amount: 60000, currency: 'UAH', stage: 'WON', closedAt: new Date(Date.now() - 5 * day), clientId: created[0].id, ownerId: manager.id },
    { title: 'Чат-бот для Viber', amount: 800, currency: 'USD', stage: 'LOST', closedAt: new Date(Date.now() - 10 * day), clientId: created[4].id, ownerId: manager.id },
  ] as const;
  const createdDeals = [];
  for (const d of deals) createdDeals.push(await prisma.deal.create({ data: d }));

  const tasks = [
    { title: 'Надіслати комерційну пропозицію', priority: 'HIGH', status: 'TODO', dueDate: new Date(Date.now() + day), dealId: createdDeals[1].id, clientId: created[2].id, assigneeId: admin.id },
    { title: 'Дзвінок: уточнити вимоги', priority: 'MEDIUM', status: 'IN_PROGRESS', dueDate: new Date(Date.now() - day), dealId: createdDeals[3].id, clientId: created[1].id, assigneeId: manager.id },
    { title: 'Демо прототипу замовнику', priority: 'HIGH', status: 'TODO', dueDate: new Date(Date.now() + 3 * day), dealId: createdDeals[0].id, clientId: created[0].id, assigneeId: manager.id },
    { title: 'Підготувати BPMN процесу звернень', priority: 'LOW', status: 'TODO', dueDate: new Date(Date.now() + 7 * day), dealId: createdDeals[4].id, clientId: created[5].id, assigneeId: manager.id },
    { title: 'Підписати акт виконаних робіт', priority: 'MEDIUM', status: 'DONE', dueDate: new Date(Date.now() - 4 * day), dealId: createdDeals[5].id, clientId: created[0].id, assigneeId: manager.id },
  ] as const;
  for (const t of tasks) await prisma.task.create({ data: t });

  console.log('Seeded demo data: admin@demo.ua / manager@demo.ua, password demo1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

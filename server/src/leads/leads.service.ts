import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeadDto } from './dto/create-lead.dto';

@Injectable()
export class LeadsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Intake flow: find-or-create client (dedupe by email/phone) -> open a NEW deal
   * -> create a follow-up task due within 24h. All-or-nothing in one transaction.
   */
  async intake(dto: CreateLeadDto) {
    if (!dto.email && !dto.phone) throw new BadRequestException('Either email or phone is required');
    const email = dto.email?.toLowerCase();

    return this.prisma.$transaction(async (tx) => {
      const match: Prisma.ClientWhereInput[] = [];
      if (email) match.push({ email });
      if (dto.phone) match.push({ phone: dto.phone });
      const existing = await tx.client.findFirst({ where: { OR: match } });

      const client =
        existing ??
        (await tx.client.create({
          data: { name: dto.name, email, phone: dto.phone, source: dto.source, status: 'LEAD' },
        }));

      const deal = await tx.deal.create({
        data: { title: dto.subject, amount: dto.budget ?? 0, currency: dto.currency, clientId: client.id, ownerId: client.ownerId },
      });

      await tx.task.create({
        data: {
          title: `Зв'язатися з лідом: ${client.name}`,
          priority: 'HIGH',
          dueDate: new Date(Date.now() + 24 * 3600 * 1000),
          clientId: client.id,
          dealId: deal.id,
          assigneeId: client.ownerId,
        },
      });

      return { clientId: client.id, dealId: deal.id, duplicate: !!existing };
    });
  }
}

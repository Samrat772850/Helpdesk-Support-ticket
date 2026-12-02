import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { Ticket } from './ticket.entity.js';
import { TicketComment } from './ticket-comment.entity.js';
import { TicketActivity } from './ticket-activity.entity.js';
import { Staff } from '../staff/staff.entity.js';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket) private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(TicketComment) private readonly commentRepository: Repository<TicketComment>,
    @InjectRepository(TicketActivity) private readonly activityRepository: Repository<TicketActivity>,
    @InjectRepository(Staff) private readonly staffRepository: Repository<Staff>,
  ) {}
  async findAll(status?: Ticket['status'], priority?: Ticket['priority']) {
    const where: FindOptionsWhere<Ticket> = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    return this.ticketRepository.find({ where, relations: { assignee: true }, order: { createdAt: 'DESC' } });
  }
  async findOne(id: number) {
    const ticket = await this.ticketRepository.findOne({ where: { id }, relations: { assignee: true, comments: true, activities: true } });
    if (!ticket) throw new NotFoundException(`Ticket with ID ${id} not found`);
    ticket.comments?.sort((a,b) => a.createdAt.getTime() - b.createdAt.getTime());
    ticket.activities?.sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime());
    return ticket;
  }
  async findOnePublic(id: number) {
    const ticket = await this.findOne(id);
    ticket.comments = (ticket.comments || []).filter(comment => !comment.isInternal);
    return ticket;
  }
  async create(dto: CreateTicketDto) {
    const ticket = await this.ticketRepository.save(this.ticketRepository.create({ ...dto, status: 'open' }));
    await this.log(ticket, 'Ticket created', `Priority set to ${ticket.priority}`);
    return this.findOne(ticket.id);
  }
  async update(id: number, dto: UpdateTicketDto) {
    const ticket = await this.findOne(id);
    if (ticket.status === 'closed') throw new BadRequestException('Closed ticket cannot be updated');
    Object.assign(ticket, dto);
    const saved = await this.ticketRepository.save(ticket);
    await this.log(saved, 'Ticket updated', 'Ticket details were changed');
    return this.findOne(id);
  }
  async closeTicket(id: number) {
    const ticket = await this.findOne(id);
    if (ticket.status === 'closed') throw new BadRequestException('Ticket is already closed');
    ticket.status = 'closed';
    await this.ticketRepository.save(ticket);
    await this.log(ticket, 'Ticket closed', 'Ticket marked as resolved');
    return this.findOne(id);
  }
  async assign(id: number, staffId: number) {
    const ticket = await this.findOne(id);
    const staff = await this.staffRepository.findOne({ where: { id: staffId, isActive: true } });
    if (!staff) throw new NotFoundException('Active staff member not found');
    ticket.assignee = staff;
    await this.ticketRepository.save(ticket);
    await this.log(ticket, 'Ticket assigned', `Assigned to ${staff.name}`);
    return this.findOne(id);
  }
  async addComment(id: number, dto: CreateCommentDto) {
    const ticket = await this.findOne(id);
    const comment = this.commentRepository.create({
      ticket, message: dto.message.trim(), isInternal: dto.isInternal ?? false,
      authorName: dto.authorName?.trim() || 'Support team',
    });
    await this.commentRepository.save(comment);
    await this.log(ticket, dto.isInternal ? 'Internal note added' : 'Comment added', `By ${comment.authorName}`);
    return this.findOne(id);
  }
  private async log(ticket: Ticket, action: string, details: string) {
    await this.activityRepository.save(this.activityRepository.create({ ticket, action, details }));
  }
}

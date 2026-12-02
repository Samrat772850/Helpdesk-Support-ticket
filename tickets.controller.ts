import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { FilterTicketsQueryDto } from './dto/filter-tickets-query.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { AssignTicketDto } from './dto/assign-ticket.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { StaffGuard } from './guards/staff.guard.js';
import { TicketsService } from './tickets.service.js';
@Controller('tickets')
export class TicketsController {
  constructor(private readonly service: TicketsService) {}
  @Get() findAll(@Query() filters: FilterTicketsQueryDto) { return this.service.findAll(filters.status, filters.priority); }
  @UseGuards(StaffGuard)
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }
  @Post() create(@Body() dto: CreateTicketDto) { return this.service.create(dto); }
  @UseGuards(StaffGuard)
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTicketDto) { return this.service.update(id, dto); }
  @UseGuards(StaffGuard)
  @Patch(':id/close') close(@Param('id', ParseIntPipe) id: number) { return this.service.closeTicket(id); }
  @UseGuards(StaffGuard)
  @Patch(':id/assign') assign(@Param('id', ParseIntPipe) id: number, @Body() dto: AssignTicketDto) { return this.service.assign(id, dto.staffId); }
  @UseGuards(StaffGuard)
  @Post(':id/comments') comment(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateCommentDto) { return this.service.addComment(id, dto); }
}

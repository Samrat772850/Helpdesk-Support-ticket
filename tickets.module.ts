import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RequestLoggerMiddleware } from '../common/request-logger.middleware.js';
import { Staff } from '../staff/staff.entity.js';
import { StaffGuard } from './guards/staff.guard.js';
import { Ticket } from './ticket.entity.js';
import { TicketActivity } from './ticket-activity.entity.js';
import { TicketComment } from './ticket-comment.entity.js';
import { TicketsController } from './tickets.controller.js';
import { TicketsService } from './tickets.service.js';
@Module({
  imports: [TypeOrmModule.forFeature([Ticket, TicketComment, TicketActivity, Staff])],
  controllers: [TicketsController],
  providers: [TicketsService, StaffGuard],
  exports: [TicketsService],
})
export class TicketsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) { consumer.apply(RequestLoggerMiddleware).forRoutes(TicketsController); }
}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StaffGuard } from '../tickets/guards/staff.guard.js';
import { Staff } from './staff.entity.js';
import { StaffController } from './staff.controller.js';
import { StaffService } from './staff.service.js';
@Module({ imports: [TypeOrmModule.forFeature([Staff])], controllers: [StaffController], providers: [StaffService, StaffGuard], exports: [StaffService] })
export class StaffModule {}

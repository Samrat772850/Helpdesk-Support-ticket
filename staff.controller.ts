import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { StaffGuard } from '../tickets/guards/staff.guard.js';
import { CreateStaffDto } from './dto/create-staff.dto.js';
import { StaffService } from './staff.service.js';
@Controller('staff')
@UseGuards(StaffGuard)
export class StaffController {
  constructor(private readonly service: StaffService) {}
  @Get() findAll() { return this.service.findAll(); }
  @Post() create(@Body() dto: CreateStaffDto) { return this.service.create(dto); }
  @Patch(':id/active') setActive(@Param('id', ParseIntPipe) id: number, @Body('isActive') isActive: boolean) {
    return this.service.setActive(id, isActive);
  }
}

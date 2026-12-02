import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Staff } from './staff.entity.js';
import { CreateStaffDto } from './dto/create-staff.dto.js';
@Injectable()
export class StaffService {
  constructor(@InjectRepository(Staff) private readonly repo: Repository<Staff>) {}
  findAll() { return this.repo.find({ order: { name: 'ASC' } }); }
  async create(dto: CreateStaffDto) {
    if (await this.repo.findOne({ where: { email: dto.email } })) throw new ConflictException('A staff member with this email already exists');
    return this.repo.save(this.repo.create(dto));
  }
  async setActive(id: number, isActive: boolean) {
    const member = await this.repo.findOne({ where: { id } });
    if (!member) throw new NotFoundException('Staff member not found');
    member.isActive = isActive;
    return this.repo.save(member);
  }
}

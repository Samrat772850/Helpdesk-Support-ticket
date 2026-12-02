
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';

import { Staff } from '../staff/staff.entity.js';
import { TicketComment } from './ticket-comment.entity.js';
import { TicketActivity } from './ticket-activity.entity.js';

export type TicketPriority = 'low' | 'medium' | 'high';
export type TicketStatus = 'open' | 'closed';

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  subject: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 20 })
  priority: TicketPriority;

  @Column({ type: 'varchar', length: 20, default: 'open' })
  status: TicketStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(
    () => Staff,
    (staff) => staff.assignedTickets,
    {
      nullable: true,
      onDelete: 'SET NULL',
    },
  )
  assignee: Relation<Staff> | null;

  @OneToMany(
    () => TicketComment,
    (comment) => comment.ticket,
  )
  comments: Relation<TicketComment[]>;

  @OneToMany(
    () => TicketActivity,
    (activity) => activity.ticket,
  )
  activities: Relation<TicketActivity[]>;
}


import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';
import { Ticket } from './ticket.entity.js';

@Entity('ticket_activities')
export class TicketActivity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 120 })
  action: string;

  @Column({ type: 'text', nullable: true })
  details: string | null;

  @Column({
    type: 'varchar',
    length: 120,
    default: 'Administrator',
  })
  actorName: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(
    () => Ticket,
    (ticket) => ticket.activities,
    {
      onDelete: 'CASCADE',
    },
  )
  ticket: Relation<Ticket>;
}

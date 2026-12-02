
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';
import { Ticket } from './ticket.entity.js';

@Entity('ticket_comments')
export class TicketComment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'boolean', default: false })
  isInternal: boolean;

  @Column({
    type: 'varchar',
    length: 120,
    default: 'Support team',
  })
  authorName: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(
    () => Ticket,
    (ticket) => ticket.comments,
    {
      onDelete: 'CASCADE',
    },
  )
  ticket: Relation<Ticket>;
}

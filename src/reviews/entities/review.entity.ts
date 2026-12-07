import type { Relation } from 'typeorm';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Workshop } from '../../workshops/entities/workshops.entity.js';

@Entity('reviews')
@Check(`rating >= 1 AND rating <=5`)
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  studentId: string;

  @ManyToOne(() => User, (student) => student.reviews, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'studentId' })
  student: Relation<User>;

  @Column({ type: 'uuid' })
  workshopId: string;

  @ManyToOne(() => Workshop, (workshop) => workshop.reviews, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'workshopId' })
  workshop: Relation<Workshop>;

  @Column({ type: 'int' })
  rating: number;

  @Column({ type: 'varchar' })
  comment: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

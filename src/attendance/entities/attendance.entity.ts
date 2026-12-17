import type { Relation } from 'typeorm';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Enrollment } from '../../enrollments/entities/enrollment.entity.js';
import { Session } from '../../sessions/entities/session.entity.js';
import { User } from '../../users/entities/user.entity.js';

export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  LATE = 'LATE',
  EXCUSED = 'EXCUSED',
}

@Entity('attendance')
export class Attendance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  enrollmentId: string;

  @ManyToOne(() => Enrollment, (enrollment) => enrollment, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'enrollmentId' })
  enrollment: Relation<Enrollment>;

  @Column({ type: 'uuid' })
  sessionId: string;

  @ManyToOne(() => Session, (session) => session.attendance)
  @JoinColumn({ name: 'sessionId' })
  session: Relation<Session>;

  @Column({ type: 'enum', enum: AttendanceStatus })
  status: AttendanceStatus;

  @CreateDateColumn()
  markedAt: Date;

  @Column({ type: 'uuid', nullable: true })
  markedById: string;

  @ManyToOne(() => User, (instructor) => instructor.attendance, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'markedById' })
  markedBy: Relation<User>;
}

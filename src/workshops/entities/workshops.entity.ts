import type { Relation } from 'typeorm';
import {
  BeforeInsert,
  BeforeUpdate,
  Check,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Category } from '../../categories/entities/category.entity.js';
import { generateSlug } from '../../common/utils/generate-slug.util.js';
import { Enrollment } from '../../enrollments/entities/enrollment.entity.js';
import { Review } from '../../reviews/entities/review.entity.js';
import { Session } from '../../sessions/entities/session.entity.js';
import { Tag } from '../../tags/entities/tag.entity.js';
import { User } from '../../users/entities/user.entity.js';

export enum WorkshopStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

@Entity('workshops')
@Check(`price > 0`)
export class Workshop {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  instructorId: string;

  @ManyToOne(() => User, (instructor) => instructor.workshops, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'instructorId' })
  instructor: Relation<User>;

  @Column({ type: 'uuid', nullable: true })
  categoryId: string;

  @ManyToOne(() => Category, (category) => category.workshops, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'categoryId' })
  category: Relation<Category>;

  @Column({ type: 'varchar' })
  title: string;

  @Column({ type: 'varchar', unique: true })
  slug: string;

  @BeforeInsert()
  @BeforeUpdate()
  generateSlug() {
    if (this.title) {
      this.slug = generateSlug(this.title);
    }
  }

  @Column({ type: 'varchar' })
  description: string;

  @Column({
    type: 'numeric',
    transformer: { from: (value) => Number(value), to: (value) => value },
  })
  price: number;

  @Column({ type: 'int' })
  capacity: number;

  @Column({ type: 'enum', enum: WorkshopStatus, default: WorkshopStatus.DRAFT })
  status: WorkshopStatus;

  @Column({ type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt: Date | null;

  @ManyToMany(() => Tag, (tag) => tag.workshops)
  tags: Relation<Tag>[];

  @OneToMany(() => Session, (session) => session.workshop, {
    cascade: ['insert'],
  })
  sessions: Session[];

  @OneToMany(() => Enrollment, (enrollment) => enrollment.workshop)
  enrollments: Relation<Enrollment>[];

  @OneToMany(() => Review, (review) => review.workshop)
  reviews: Relation<Review>[];
}

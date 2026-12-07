import type { Relation } from 'typeorm';
import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Workshop } from '../../workshops/entities/workshops.entity.js';

@Entity('tags')
export class Tag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar', unique: true })
  slug: string;

  @ManyToMany(() => Workshop, (workshop) => workshop.tags)
  @JoinTable({ name: 'workshop_tags' })
  workshops: Relation<Workshop>[];
}

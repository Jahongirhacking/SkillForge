import type { Relation } from 'typeorm';
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { generateSlug } from '../../common/utils/generate-slug.util.js';
import { Workshop } from '../../workshops/entities/workshops.entity.js';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', unique: true })
  name: string;

  @Column({ type: 'varchar', unique: true })
  slug: string;

  @BeforeInsert()
  @BeforeUpdate()
  generateSlug() {
    if (this.name) {
      this.slug = generateSlug(this.name);
    }
  }

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Workshop, (workshop) => workshop.category)
  workshops: Relation<Workshop>[];
}

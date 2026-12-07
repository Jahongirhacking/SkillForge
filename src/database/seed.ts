import * as bcrypt from 'bcrypt';
import 'dotenv/config';
import 'reflect-metadata';
import { User, UserRole } from '../users/entities/user.entity.js';
import AppDataSource from './data-source.js';

export const runSeed = async () => {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required');
  }
  const dataSource = await AppDataSource.initialize();

  try {
    const userRepo = dataSource.getRepository(User);
    if (!(await userRepo.findOneBy({ email: process.env['ADMIN_EMAIL'] }))) {
      const passwordHash = await bcrypt.hash(
        process.env['ADMIN_PASSWORD']!,
        10,
      );
      const admin = userRepo.create({
        fullName: 'Admin',
        role: UserRole.ADMIN,
        email: process.env['ADMIN_EMAIL'],
        passwordHash,
      });
      const savedAdmin = await userRepo.save(admin);
      console.log(`Admin created successfully: ${savedAdmin.email}`);
    } else {
      console.log(`The admin is created already`);
    }
  } finally {
    await dataSource.destroy();
  }
};

runSeed();

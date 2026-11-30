import 'dotenv/config';
import { prisma } from '../lib/db';
import { hashPassword } from '../lib/security/crypto';
import { ensureSystemDefaults } from '../lib/seed/defaults';

async function main() {
  await ensureSystemDefaults();

  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim();
  const name = process.env.ADMIN_BOOTSTRAP_NAME?.trim() || 'Mohit Lakhara';

  if (email && password) {
    if (password.length < 12) {
      throw new Error('ADMIN_BOOTSTRAP_PASSWORD must be at least 12 characters long.');
    }

    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (!existing) {
      const passwordHash = await hashPassword(password);
      await prisma.adminUser.create({
        data: {
          email,
          name,
          passwordHash,
          role: 'OWNER',
        },
      });
      console.log(`Bootstrapped initial admin user: ${email}`);
    } else {
      console.log(`Admin user already exists: ${email}`);
    }
  } else {
    console.log(
      'No ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD provided; skipped admin user creation.'
    );
  }

  console.log('System defaults seeded successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

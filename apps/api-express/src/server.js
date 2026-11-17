import { createApp } from './app.js';
import { pool } from './config/database.js';
import { env } from './config/env.js';
import { createStaffRepository } from './repositories/staff-repository.js';
import { createStaffService } from './services/staff-service.js';

const repository = createStaffRepository(pool);
const staffService = createStaffService({ repository, bcryptRounds: env.bcryptRounds });
const app = createApp({ staffService });

const server = app.listen(env.port, () => {
  console.log(`Sunbeam Express API listening on port ${env.port}`);
});

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

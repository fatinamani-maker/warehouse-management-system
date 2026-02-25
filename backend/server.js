import dotenv from 'dotenv';
import { app } from './app.js';

dotenv.config({ path: '../.env' });

const PORT = process.env.BACKEND_PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const server = app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║   Warehouse Management System (WMS)           ║
║   Backend Server Started                      ║
╚═══════════════════════════════════════════════╝

📍 Environment: ${NODE_ENV}
🚀 Server: http://localhost:${PORT}
📊 Health Check: http://localhost:${PORT}/api/health
🔧 Database Test: http://localhost:${PORT}/api/test-db

Press CTRL+C to stop the server.
  `);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`[ERROR] Port ${PORT} is already in use`);
  } else {
    console.error('[ERROR]', error);
  }
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('[SHUTDOWN] SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('[SHUTDOWN] HTTP server closed');
    process.exit(0);
  });
});

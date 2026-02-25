import { query } from '../config/database.js';

const healthCheck = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      data: {
        service: 'warehouse-management-system',
        status: 'operational',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
      },
    });
  } catch (error) {
    next(error);
  }
};

const testDatabaseConnection = async (req, res, next) => {
  try {
    const result = await query('SELECT NOW()');
    
    return res.status(200).json({
      success: true,
      data: {
        message: 'Database connection successful',
        timestamp: result.rows[0].now,
        database: process.env.PGDATABASE,
      },
    });
  } catch (error) {
    console.error('[TEST DB] Connection failed', {
      message: error.message,
      database: process.env.PGDATABASE,
      host: process.env.PGHOST,
      timestamp: new Date().toISOString(),
    });

    return res.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_CONNECTION_FAILED',
        message: 'Unable to connect to database',
      },
    });
  }
};

export { healthCheck, testDatabaseConnection };

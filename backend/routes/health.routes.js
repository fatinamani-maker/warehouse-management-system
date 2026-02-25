import express from 'express';
import { healthCheck, testDatabaseConnection } from '../controllers/health.controller.js';

const router = express.Router();

router.get('/health', healthCheck);
router.get('/test-db', testDatabaseConnection);

export default router;

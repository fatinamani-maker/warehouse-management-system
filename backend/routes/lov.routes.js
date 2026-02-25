import express from 'express';
import { verifyClerkJwt } from '../src/middlewares/auth.js';
import { rbacMiddleware } from '../middleware/rbacMiddleware.js';
import {
  listLoV,
  createLoV,
  updateLoV,
  deleteLoV,
} from '../controllers/lov.controller.js';

const router = express.Router();

router.use(verifyClerkJwt);

router.get('/', rbacMiddleware(['superadmin', 'hqadmin']), listLoV);
router.post('/', rbacMiddleware(['superadmin']), createLoV);
router.put('/:lovId', rbacMiddleware(['superadmin']), updateLoV);
router.delete('/:lovId', rbacMiddleware(['superadmin']), deleteLoV);

export default router;

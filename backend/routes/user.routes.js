import express from 'express';
import { verifyClerkJwt } from '../middlewares/verifyClerkJwt.js';
import { rbacMiddleware } from '../middleware/rbacMiddleware.js';
import {
  createUser,
  listUsers,
  getUserById,
  updateUser,
} from '../controllers/user.controller.js';

const router = express.Router();

router.use(verifyClerkJwt);

// ✅ ADD THIS TEST ROUTE
router.get("/test", (req, res) => {
  res.json({
    message: "Token valid",
    clerkUserId: req.auth?.sub,
  });
});

router.get('/', rbacMiddleware(['superadmin', 'hqadmin']), listUsers);
router.post('/', rbacMiddleware(['superadmin', 'hqadmin']), createUser);
router.get('/:userId', rbacMiddleware(['superadmin', 'hqadmin']), getUserById);
router.put('/:userId', rbacMiddleware(['superadmin', 'hqadmin']), updateUser);

export default router;
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config({ path: '../../.env' });

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const validatePasswordComplexity = (password) => {
  if (!PASSWORD_REGEX.test(password)) {
    return {
      valid: false,
      message: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character',
    };
  }
  return { valid: true };
};

const hashPassword = async (password) => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    console.error('[PASSWORD HASH ERROR]', { message: error.message });
    throw error;
  }
};

const verifyPassword = async (password, hashedPassword) => {
  try {
    return await bcrypt.compare(password, hashedPassword);
  } catch (error) {
    console.error('[PASSWORD VERIFY ERROR]', { message: error.message });
    throw error;
  }
};

const generateToken = (userId, roleId, tenantId, email) => {
  const payload = {
    user_id: userId,
    role_id: roleId,
    tenant_id: tenantId,
    email,
    iat: Math.floor(Date.now() / 1000),
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRY || '7d',
  });

  return token;
};

const maskSensitive = (value) => {
  if (!value || typeof value !== 'string') return '***';
  return '*'.repeat(Math.min(value.length, 3));
};

export {
  validatePasswordComplexity,
  hashPassword,
  verifyPassword,
  generateToken,
  maskSensitive,
};

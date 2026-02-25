import { query } from '../config/database.js';

const LOV_TYPES = {
  DOCUMENT_TYPE: 'DOCUMENT_TYPE',
  WAREHOUSE_TYPE: 'WAREHOUSE_TYPE',
  USER_ROLE: 'USER_ROLE',
  STATUS: 'STATUS',
};

const listLoV = async (req, res, next) => {
  try {
    const { type, page = 1, pageSize = 50 } = req.query;
    const tenantId = req.context.tenant_id;

    console.log('[LIST LOV]', {
      type,
      tenant_id: tenantId,
      page,
      pageSize,
      timestamp: new Date().toISOString(),
    });

    const mockData = {
      DOCUMENT_TYPE: [
        { id: 'LOV_DOC_001', code: 'PO', description: 'Purchase Order' },
        { id: 'LOV_DOC_002', code: 'GRN', description: 'Goods Receipt Note' },
      ],
      USER_ROLE: [
        { id: 'LOV_ROLE_001', code: 'superadmin', description: 'Super Administrator' },
        { id: 'LOV_ROLE_002', code: 'hqadmin', description: 'HQ Administrator' },
        { id: 'LOV_ROLE_003', code: 'storemanager', description: 'Store Manager' },
      ],
      STATUS: [
        { id: 'LOV_STATUS_001', code: 'ACTIVE', description: 'Active' },
        { id: 'LOV_STATUS_002', code: 'INACTIVE', description: 'Inactive' },
      ],
    };

    return res.status(200).json({
      success: true,
      data: mockData[type] || [],
      pagination: {
        page: Number(page),
        pageSize: Number(pageSize),
        total: (mockData[type] || []).length,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createLoV = async (req, res, next) => {
  try {
    const { type, code, description } = req.body;
    const tenantId = req.context.tenant_id;

    console.log('[CREATE LOV]', {
      type,
      code,
      tenant_id: tenantId,
      timestamp: new Date().toISOString(),
    });

    return res.status(201).json({
      success: true,
      data: {
        id: 'LOV_001',
        type,
        code,
        description,
        message: 'LOV created successfully (stub)',
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateLoV = async (req, res, next) => {
  try {
    const { lovId } = req.params;
    const { code, description } = req.body;
    const tenantId = req.context.tenant_id;

    console.log('[UPDATE LOV]', {
      lov_id: lovId,
      tenant_id: tenantId,
      timestamp: new Date().toISOString(),
    });

    return res.status(200).json({
      success: true,
      data: { message: 'LOV updated successfully (stub)' },
    });
  } catch (error) {
    next(error);
  }
};

const deleteLoV = async (req, res, next) => {
  try {
    const { lovId } = req.params;
    const { cancellation_reason } = req.body;
    const tenantId = req.context.tenant_id;

    console.log('[DELETE LOV]', {
      lov_id: lovId,
      reason: cancellation_reason,
      tenant_id: tenantId,
      timestamp: new Date().toISOString(),
    });

    return res.status(200).json({
      success: true,
      data: { message: 'LOV deleted successfully (stub)' },
    });
  } catch (error) {
    next(error);
  }
};

export {
  LOV_TYPES,
  listLoV,
  createLoV,
  updateLoV,
  deleteLoV,
};

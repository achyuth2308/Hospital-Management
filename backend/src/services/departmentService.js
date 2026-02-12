const departmentRepository = require('../repositories/departmentRepository');
const { AppError } = require('../middleware/errorHandler');
const { logAudit } = require('../utils/auditLogger');

const getAll = async () => {
    return departmentRepository.findAll();
};

const getById = async (id) => {
    const dept = await departmentRepository.findById(id);
    if (!dept) throw new AppError('Department not found', 404);
    return dept;
};

const create = async (userId, data) => {
    const dept = await departmentRepository.create(data);
    await logAudit(userId, 'CREATE_DEPARTMENT', 'DEPARTMENT', dept.id, { name: data.name });
    return dept;
};

const update = async (userId, id, data) => {
    const dept = await departmentRepository.findById(id);
    if (!dept) throw new AppError('Department not found', 404);
    await departmentRepository.update(id, data);
    await logAudit(userId, 'UPDATE_DEPARTMENT', 'DEPARTMENT', id, data);
};

const remove = async (userId, id) => {
    const dept = await departmentRepository.findById(id);
    if (!dept) throw new AppError('Department not found', 404);
    await departmentRepository.remove(id);
    await logAudit(userId, 'DELETE_DEPARTMENT', 'DEPARTMENT', id);
};

module.exports = { getAll, getById, create, update, remove };

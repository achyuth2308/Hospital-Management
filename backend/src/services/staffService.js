const staffRepository = require('../repositories/staffRepository');
const authService = require('./authService');
const { AppError } = require('../middleware/errorHandler');
const { logAudit } = require('../utils/auditLogger');
const { ROLES } = require('../constants');

const createReceptionist = async (adminUserId, { email, password, shift }) => {
    const user = await authService.createStaffUser({ email, password, role: ROLES.RECEPTION });
    const id = await staffRepository.createReceptionist(user.id, shift);
    await logAudit(adminUserId, 'CREATE_RECEPTIONIST', 'RECEPTIONIST', id, { email, shift });
    return { id, userId: user.id, email };
};

const createLabTech = async (adminUserId, { email, password, labSection }) => {
    const user = await authService.createStaffUser({ email, password, role: ROLES.LAB });
    const id = await staffRepository.createLabTech(user.id, labSection);
    await logAudit(adminUserId, 'CREATE_LAB_TECH', 'LAB_TECHNICIAN', id, { email, labSection });
    return { id, userId: user.id, email };
};

const getAllReceptionists = async () => {
    return staffRepository.findAllReceptionists();
};

const getAllLabTechs = async () => {
    return staffRepository.findAllLabTechs();
};

module.exports = { createReceptionist, createLabTech, getAllReceptionists, getAllLabTechs };

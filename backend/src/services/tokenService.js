const tokenRepository = require('../repositories/tokenRepository');
const patientRepository = require('../repositories/patientRepository');
const { AppError } = require('../middleware/errorHandler');
const { logAudit } = require('../utils/auditLogger');

const generateToken = async (userId, { patientId, tokenType }) => {
    const today = new Date().toISOString().split('T')[0];
    const tokenNumber = await tokenRepository.getNextTokenNumber(tokenType, today);

    const id = await tokenRepository.create({
        patientId,
        tokenNumber,
        tokenType,
        tokenDate: today
    });

    await logAudit(userId, 'GENERATE_TOKEN', 'TOKEN', id, { patientId, tokenType, tokenNumber });

    return { id, tokenNumber, tokenType, tokenDate: today };
};

const getByDate = async (date, tokenType) => {
    return tokenRepository.findByDate(date, tokenType);
};

const getTodayTokens = async (tokenType) => {
    const today = new Date().toISOString().split('T')[0];
    return tokenRepository.findByDate(today, tokenType);
};

const updateStatus = async (userId, tokenId, status) => {
    const token = await tokenRepository.findById(tokenId);
    if (!token) throw new AppError('Token not found', 404);
    await tokenRepository.updateStatus(tokenId, status);
    await logAudit(userId, 'UPDATE_TOKEN_STATUS', 'TOKEN', tokenId, { status });
};

module.exports = { generateToken, getByDate, getTodayTokens, updateStatus };

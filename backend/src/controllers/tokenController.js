const tokenService = require('../services/tokenService');
const { sendSuccess } = require('../utils/response');

const generate = async (req, res, next) => {
    try {
        const result = await tokenService.generateToken(req.user.id, req.body);
        sendSuccess(res, 201, 'Token generated', result);
    } catch (error) { next(error); }
};

const getByDate = async (req, res, next) => {
    try {
        const { date, tokenType } = req.query;
        const tokens = await tokenService.getByDate(date, tokenType);
        sendSuccess(res, 200, 'Tokens fetched', tokens);
    } catch (error) { next(error); }
};

const getToday = async (req, res, next) => {
    try {
        const { tokenType } = req.query;
        const tokens = await tokenService.getTodayTokens(tokenType);
        sendSuccess(res, 200, 'Today tokens', tokens);
    } catch (error) { next(error); }
};

const updateStatus = async (req, res, next) => {
    try {
        await tokenService.updateStatus(req.user.id, req.params.id, req.body.status);
        sendSuccess(res, 200, 'Token status updated');
    } catch (error) { next(error); }
};

module.exports = { generate, getByDate, getToday, updateStatus };

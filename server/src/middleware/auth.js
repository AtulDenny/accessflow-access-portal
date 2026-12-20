const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
exports.authenticate = asyncHandler(async (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) throw new ApiError(401, 'Authentication required');
  let payload; try { payload = jwt.verify(token, process.env.JWT_SECRET); } catch { throw new ApiError(401, 'Invalid or expired token'); }
  const user = await User.findById(payload.sub); if (!user) throw new ApiError(401, 'User no longer exists');
  req.user = user; next();
});
exports.authorize = (...roles) => (req, res, next) => roles.includes(req.user.role) ? next() : next(new ApiError(403, 'Insufficient permissions'));

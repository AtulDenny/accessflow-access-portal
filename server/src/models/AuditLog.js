const mongoose = require('mongoose');
const schema = new mongoose.Schema({ actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, action: { type: String, required: true }, request: { type: mongoose.Schema.Types.ObjectId, ref: 'AccessRequest', default: null }, details: { type: mongoose.Schema.Types.Mixed, default: {} } }, { timestamps: true });
module.exports = mongoose.model('AuditLog', schema);

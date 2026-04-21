const mongoose = require('mongoose');

const PrivacySchema = new mongoose.Schema({
    userId: { type: String, ref: 'User', required: true, unique: true }, // ربط بالـ UID الأساسي
    blockedUsers: [{ type: String }], // قائمة الـ UIDs المحظورين
    closeFriends: [{ type: String }], // قائمة الأصدقاء المقربين
    commentControl: { type: String, enum: ['everyone', 'followers', 'none'], default: 'everyone' },
    hideContentFrom: [{ type: String }], // أشخاص محددين ما يشوفوا منشوراتك
    isPrivateAccount: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Privacy', PrivacySchema);
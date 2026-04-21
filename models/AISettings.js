const mongoose = require('mongoose');

const AISettingsSchema = new mongoose.Schema({
    userId: { type: String, ref: 'User', required: true, unique: true },
    autoReply: { type: Boolean, default: false },
    aiTone: { type: String, default: 'friendly' }, // friendly, sarcastic, professional
    aiInstructions: { type: String, default: "" }, // تعليمات خاصة للبوت
    blacklistedWords: [{ type: String }], // كلمات إذا انبعتت البوت ما يرد عليها
}, { timestamps: true });

module.exports = mongoose.model('AISettings', AISettingsSchema);
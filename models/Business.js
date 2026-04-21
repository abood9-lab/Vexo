const mongoose = require('mongoose');

const BusinessSchema = new mongoose.Schema({
    userId: { type: String, ref: 'User', required: true, unique: true },
    isBusiness: { type: Boolean, default: false },
    category: { type: String }, // مثلاً: مبرمج، متجر ملابس، مدون
    businessEmail: { type: String },
    location: { type: String },
    website: { type: String },
    insights: { 
        profileViews: { type: Number, default: 0 },
        reach: { type: Number, default: 0 }
    }
}, { timestamps: true });

module.exports = mongoose.model('Business', BusinessSchema);
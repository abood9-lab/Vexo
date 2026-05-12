const mongoose = require('mongoose');

const storySchema = new mongoose.Schema({
    // ربط الستوري بصاحبها
    uid: { type: String, required: true }, 
    username: { type: String, required: true },
    profilePic: { type: String, default: "" },

    // محتوى الستوري
    type: { type: String, enum: ['image', 'video'], default: 'image' },
    contentURL: { type: String, required: true }, // رابط الصورة أو الفيديو من مخزن الوسائط
    caption: { type: String, maxLength: 200, default: "" },

    // ميزات تفاعلية
    viewers: [{ 
        uid: String, 
        username: String, 
        viewedAt: { type: Date, default: Date.now } 
    }],
    
    // الإحصائيات
    viewsCount: { type: Number, default: 0 },

    // --- السحر هنا: الحذف التلقائي بعد 24 ساعة ---
    createdAt: { 
        type: Date, 
        default: Date.now, 
        index: { expires: '24h' } // المونجو دي بي سيحذف الوثيقة تلقائياً بعد يوم
    }

}, { timestamps: true });

// تصدير الموديل
module.exports = mongoose.model('Story', storySchema);

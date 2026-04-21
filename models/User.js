const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    // --- البيانات الأساسية ---
    uid: { type: String, required: true, unique: true },
    username: { type: String, required: true, unique: true, lowercase: true },
    fullname: { type: String, default: "" },
    email: { type: String, required: true },
    phoneNumber: { type: String, default: "" },
    profilePic: { type: String, default: "" },
    bannerURL: { type: String, default: "" },
    bio: { type: String, default: "" },

    // --- نظام الحالة المؤقتة (24 ساعة) ---
    // تم إضافة هذا القسم لدعم النوتة والأغنية
    status: {
        note: { 
            text: { type: String, maxLength: 60, default: "" },
            createdAt: { type: Date } 
        },
        music: {
            title: { type: String, default: "" },
            artist: { type: String, default: "" },
            url: { type: String, default: "" }, // رابط الأغنية
            cover: { type: String, default: "" }, // غلاف الأغنية
            createdAt: { type: Date }
        }
    },

    // --- نظام المتابعة (Social Graph) ---
    followers: [{ type: String, default: [] }], 
    following: [{ type: String, default: [] }],

    // --- نظام الإشعارات (Push Notifications) ---
    fcmToken: { type: String, default: "" },
    notificationsEnabled: { type: Boolean, default: true },

    // --- نظام الأمان (Security) ---
    security: {
        twoFactorEnabled: { type: Boolean, default: false },
        lastLogin: { type: Date },
        trustedDevices: [{ type: String, default: [] }]
    },

    // --- التحكم بالخصوصية (Privacy & Visibility) ---
    privacy: {
        postsVisibility: { 
            type: String, 
            enum: ['everyone', 'followers', 'private'], 
            default: 'everyone' 
        },
        storyVisibility: { 
            type: String, 
            enum: ['everyone', 'followers', 'close_friends'], 
            default: 'everyone' 
        },
        hideStoryFrom: [{ type: String, default: [] }],
        commentControl: { type: String, default: "everyone" },
        isPrivateAccount: { type: Boolean, default: false },
        showLastSeen: { type: Boolean, default: true },
        activeStatus: { type: Boolean, default: true }
    },

    // --- القوائم السوداء والتقييد (Blocking & Restricting) ---
    socialControl: {
        blockedUsers: [{ type: String, default: [] }], 
        restrictedUsers: [{ type: String, default: [] }],
        savedPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }] // لإضافة ميزة الحفظ
    },

    // --- التواصل الاجتماعي (Social Links) ---
    socials: {
        instagram: { type: String, default: "" },
        tiktok: { type: String, default: "" },
        twitter: { type: String, default: "" },
        website: { type: String, default: "" }
    },

    // --- إعدادات الحساب والدور ---
    role: { type: String, enum: ['user', 'admin', 'moderator'], default: "user" },
    isVerified: { type: Boolean, default: false }

}, { 
    strict: true, 
    timestamps: true 
});

// تصدير الموديل ليكون متاحاً في باقي المشروع
module.exports = mongoose.model('User', userSchema);
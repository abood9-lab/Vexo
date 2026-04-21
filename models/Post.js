const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const Groq = require("groq-sdk");

// استدعاء موديل المنشور (Post Model)
const Post = require('../models/Post');

// إعداد محرك Groq باستخدام مفتاحك
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// إعداد Multer لمعالجة الملفات المرفوعة مؤقتاً
const upload = multer({ dest: 'uploads/' });

// --- 1. روت الـ AI Neural Composer (توليد المحتوى عبر Groq) ---
router.post('/ai-generate', async (req, res) => {
    const { prompt } = req.body;

    if (!prompt) {
        return res.status(400).json({ success: false, message: "Enter your neural intent first." });
    }

    try {
        // نداء موديل Llama 3 بسرعة البرق من Groq
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are the AI Neural Composer for WhiterChat. 
                    Generate a striking headline and engaging content based on the user's pulse. 
                    Style: Futuristic, Cyberpunk, short and impactful.
                    Requirement: Return ONLY a JSON object: {"headline": "...", "content": "..."}`
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            model: "llama3-8b-8192",
            response_format: { type: "json_object" } // يضمن استلام JSON نظيف
        });

        const aiData = JSON.parse(chatCompletion.choices[0].message.content);
        res.json({ success: true, ...aiData });

    } catch (err) {
        console.error("Groq Error:", err.message);
        res.status(500).json({ success: false, message: "Neural Link Fragmented. Try again." });
    }
});

// --- 2. روت الـ Broadcast (النشر النهائي وحفظ البيانات) ---
router.post('/create', upload.single('media'), async (req, res) => {
    try {
        // استلام البيانات من الفرونت إند
        const { 
            uid, 
            username, 
            profilePic, 
            headline, 
            content, 
            mediaContext, 
            location, 
            feeling, 
            tags, 
            scope, 
            isAnonymous, 
            allowAiRemastering, 
            aiPrompt 
        } = req.body;

        // التحقق من الحقول الإجبارية (Validation)
        if (!uid || !username || !content) {
            return res.status(400).json({ 
                success: false, 
                message: "Core data missing (UID, Username, or Content)." 
            });
        }

        let mediaURL = "";
        let mediaType = "";

        // معالجة الميديا عبر Cloudinary إذا وجدت
        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: 'whitechat_posts',
                resource_type: 'auto'
            });
            mediaURL = result.secure_url;
            mediaType = result.resource_type; // image أو video تلقائياً
            
            // حذف الملف المؤقت من السيرفر فوراً
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
        }

        // إنشاء كائن المنشور بناءً على الـ Schema
        const newPost = new Post({
            uid,
            username,
            profilePic,
            headline,
            content,
            mediaURL,
            mediaType,
            mediaContext,
            location,
            feeling,
            tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
            aiPrompt,
            isAiGenerated: !!aiPrompt,
            allowAiRemastering: allowAiRemastering === 'true' || allowAiRemastering === true,
            isAnonymous: isAnonymous === 'true' || isAnonymous === true,
            scope: scope || 'public'
        });

        // حفظ في قاعدة البيانات
        await newPost.save();

        res.json({ 
            success: true, 
            message: "Broadcast Manifested Successfully!",
            postId: newPost._id 
        });

    } catch (err) {
        console.error("Broadcast Error:", err.message);
        res.status(500).json({ 
            success: false, 
            message: "Critical Transmission Error: " + err.message 
        });
    }
});

module.exports = router;
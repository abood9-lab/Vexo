import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged, getIdToken } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 1. إعدادات فايربيز الخاصة بمشروعك
const firebaseConfig = { 
    apiKey: "AIzaSyBkjn1uIjzvmC4suZdA8bfYNO_fx5Hnj0s", 
    authDomain: "comments-5e3b5.firebaseapp.com", 
    projectId: "comments-5e3b5", 
    storageBucket: "comments-5e3b5.firebasestorage.app", 
    messagingSenderId: "907122259758", 
    appId: "1:907122259758:web:7819cab50ebd74dd912cbf" 
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// انتظر تحميل العناصر بالكامل
document.addEventListener('DOMContentLoaded', () => {

    // --- 2. تعريف العناصر بناءً على الـ IDs الجديدة ---
    const elements = {
        fullname: document.getElementById('fullname'),
        username: document.getElementById('username'),
        bio: document.getElementById('bio'),
        location: document.getElementById('location'),
        website: document.getElementById('website'),
        avatarImg: document.getElementById('avatarImg'),
        avatarInput: document.getElementById('avatarInput'),
        saveBtn: document.getElementById('saveBtn')
    };

    // --- 3. جلب البيانات من MongoDB عند فتح الصفحة ---
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            console.log("Whiterchat User Connected:", user.uid);
            try {
                const token = await getIdToken(user);
                const response = await fetch('/api/auth/profile', {
                    headers: { 
                        'Authorization': `Bearer ${token}`,
                        'uid': user.uid 
                    }
                });
                const data = await response.json();

                if (data) {
                    // توزيع البيانات على خانات Tailwind
                    elements.fullname.value = data.fullname || '';
                    elements.username.value = data.username || '';
                    elements.bio.value = data.bio || '';
                    elements.location.value = data.socials?.location || '';
                    elements.website.value = data.socials?.website || '';
                    if (data.profilePic) elements.avatarImg.src = data.profilePic;
                }
            } catch (err) {
                console.error("خطأ في جلب بيانات البروفايل:", err);
            }
        } else {
            // إذا لم يسجل دخول، ارجعه لصفحة اللوجن
            window.location.href = '/login';
        }
    });

    // --- 4. رفع الصورة الشخصية (Cloudinary) ---
    elements.avatarInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // تأثير بصري (تعتيم الصورة أثناء الرفع)
        elements.avatarImg.style.opacity = "0.5";

        try {
            const configRes = await fetch('/api/auth/cloudinary-config');
            const config = await configRes.json();

            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', config.uploadPreset);

            const res = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`, {
                method: 'POST',
                body: formData
            });
            const uploadData = await res.json();

            if (uploadData.secure_url) {
                elements.avatarImg.src = uploadData.secure_url;
            }
        } catch (err) {
            alert("فشل رفع الصورة، حاول مرة أخرى");
        } finally {
            elements.avatarImg.style.opacity = "1";
        }
    };

    // --- 5. حفظ التغييرات النهائية (Update MongoDB) ---
    elements.saveBtn.onclick = async () => {
        const user = auth.currentUser;
        if (!user) return;

        // تغيير شكل الزرار أثناء الحفظ
        const originalText = elements.saveBtn.innerText;
        elements.saveBtn.innerText = "SAVING... ⏳";
        elements.saveBtn.disabled = true;

        const updatedData = {
            uid: user.uid,
            fullname: elements.fullname.value,
            username: elements.username.value,
            bio: elements.bio.value,
            profilePic: elements.avatarImg.src,
            socials: {
                location: elements.location.value,
                website: elements.website.value
            }
        };

        try {
            const res = await fetch('/api/auth/update-profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedData)
            });
            const result = await res.json();

            if (result.success) {
                alert("✨ تم تحديث عالمك في وايتشات بنجاح!");
            } else {
                alert("❌ فشل التحديث: " + result.message);
            }
        } catch (err) {
            alert("❌ خطأ في الاتصال بالسيرفر");
        } finally {
            elements.saveBtn.innerText = originalText;
            elements.saveBtn.disabled = false;
        }
    };
});
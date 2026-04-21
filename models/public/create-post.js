import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// --- 1. إعدادات Firebase (نفس الإعدادات اللي بملفاتك) ---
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

// --- 2. تعريف العناصر (Mapping) ---
const elements = {
    aiPrompt: document.getElementById('ai-prompt'),
    generateBtn: document.getElementById('generate-btn'),
    headline: document.getElementById('post-headline'),
    content: document.getElementById('post-content'),
    mediaInput: document.getElementById('media-input'),
    dropZone: document.getElementById('drop-zone'),
    fileNameDisplay: document.getElementById('file-name-display'),
    previewContainer: document.getElementById('media-preview-container'),
    imagePreview: document.getElementById('image-preview'),
    videoPreview: document.getElementById('video-preview'),
    removeMediaBtn: document.getElementById('remove-media-btn'),
    broadcastBtn: document.getElementById('broadcast-btn'),
    postScope: document.getElementById('post-scope'),
    isAnonymous: document.getElementById('is-anonymous'),
    allowAiRemaster: document.getElementById('allow-ai-remaster'),
    mediaContext: document.getElementById('media-context'),
    // عناصر البروفايل في السايد بار
    userAvatar: document.getElementById('user-avatar'),
    userFullname: document.getElementById('user-fullname'),
    userUsername: document.getElementById('user-username')
};

// --- 3. إدارة الملفات المرفوعة والمعاينة (Media Handler) ---
elements.dropZone.addEventListener('click', () => elements.mediaInput.click());

elements.mediaInput.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        elements.fileNameDisplay.innerText = file.name;
        const reader = new FileReader();

        reader.onload = (e) => {
            elements.previewContainer.classList.remove('hidden');
            if (file.type.startsWith('image/')) {
                elements.imagePreview.src = e.target.result;
                elements.imagePreview.classList.remove('hidden');
                elements.videoPreview.classList.add('hidden');
            } else if (file.type.startsWith('video/')) {
                elements.videoPreview.src = e.target.result;
                elements.videoPreview.classList.remove('hidden');
                elements.imagePreview.classList.add('hidden');
            }
        };
        reader.readAsDataURL(file);
        elements.dropZone.classList.add('border-primary-container', 'bg-primary-container/10');
    }
});

// إزالة الميديا
elements.removeMediaBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    elements.mediaInput.value = "";
    elements.previewContainer.classList.add('hidden');
    elements.imagePreview.src = "";
    elements.videoPreview.src = "";
    elements.fileNameDisplay.innerText = "Drop neural data or click to upload";
    elements.dropZone.classList.remove('border-primary-container', 'bg-primary-container/10');
});

// --- 4. مولد المحتوى الذكي (AI Neural Composer) ---
elements.generateBtn.addEventListener('click', async () => {
    const promptValue = elements.aiPrompt.value.trim();
    if (!promptValue) return alert("Please describe your intent first.");

    // تحريك الزر ليظهر أنه يعمل
    elements.generateBtn.disabled = true;
    const originalContent = elements.generateBtn.innerHTML;
    elements.generateBtn.innerHTML = `<span class="material-symbols-outlined animate-spin text-sm">sync</span> <span>Syncing...</span>`;

    try {
        const response = await fetch('/api/posts/ai-generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: promptValue })
        });

        const data = await response.json();
        if (data.success) {
            elements.headline.value = data.data.headline;
            elements.content.value = data.data.content;
            // تأثير بصري بسيط عند تعبئة النصوص
            elements.headline.classList.add('animate-pulse');
            setTimeout(() => elements.headline.classList.remove('animate-pulse'), 1000);
        } else {
            alert("AI Error: " + data.message);
        }
    } catch (err) {
        console.error("AI Generation Error:", err);
        alert("Transmission to AI failed.");
    } finally {
        elements.generateBtn.disabled = false;
        elements.generateBtn.innerHTML = originalContent;
    }
});

// --- 5. وظيفة النشر (The Broadcast) ---
elements.broadcastBtn.addEventListener('click', async () => {
    const user = auth.currentUser;
    if (!user) return alert("Verify your identity first.");

    const content = elements.content.value.trim();
    if (!content) return alert("The void refuses to broadcast empty content.");

    elements.broadcastBtn.disabled = true;
    elements.broadcastBtn.innerText = "TRANSMITTING...";

    try {
        const idToken = await user.getIdToken();
        const formData = new FormData();
        
        formData.append('headline', elements.headline.value);
        formData.append('content', content);
        formData.append('scope', elements.postScope.value);
        formData.append('isAnonymous', elements.isAnonymous.checked);
        formData.append('allowAiRemastering', elements.allowAiRemaster.checked);
        formData.append('mediaContext', elements.mediaContext.value);
        
        if (elements.mediaInput.files[0]) {
            formData.append('media', elements.mediaInput.files[0]);
        }

        const res = await fetch('/api/posts/create', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${idToken}` },
            body: formData
        });

        const result = await res.json();
        
        if (result.success) {
            alert("Broadcast Manifested!");
            window.location.href = '/welcome'; // أو الصفحة اللي بدك اياها
        } else {
            alert("Rejection: " + result.message);
        }
    } catch (err) {
        console.error("Critical Transmission Error:", err);
        alert("Connection to the void lost.");
    } finally {
        elements.broadcastBtn.disabled = false;
        elements.broadcastBtn.innerText = "Broadcast Now";
    }
});

// --- 6. مزامنة بيانات المستخدم والتحقق ---
onAuthStateChanged(auth, async (user) => {
    if (user) {
        try {
            // تحديث الواجهة ببيانات المستخدم الحقيقية
            const res = await fetch(`/api/auth/get-user/${user.uid}`);
            const data = await res.json();
            if (data.success) {
                elements.userFullname.innerText = data.user.fullname || "Neon Entity";
                elements.userUsername.innerText = `@${data.user.username}`;
                if (data.user.profilePic) {
                    elements.userAvatar.src = data.user.profilePic;
                }
            }
        } catch (e) {
            console.log("Profile Sync Offline.");
        }
    } else {
        window.location.href = '/login';
    }
});
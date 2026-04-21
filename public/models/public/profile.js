import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged, getIdToken } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 1. إعداد Firebase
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
let currentUser = null;
let profileData = null;

document.addEventListener('DOMContentLoaded', () => {

    // 2. مراقبة حالة المستخدم
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            currentUser = user;
            await loadProfile();
        } else {
            window.location.href = '/login';
        }
    });

    // 3. جلب بيانات البروفايل
    async function loadProfile() {
        try {
            const token = await getIdToken(currentUser);
            const res = await fetch('/api/auth/profile', {
                headers: { 'Authorization': `Bearer ${token}`, 'uid': currentUser.uid }
            });
            profileData = await res.json();
            renderUI(profileData);
            checkStories(currentUser.uid); 
        } catch (err) {
            console.error("Critical Load Error:", err);
        }
    }

    // 4. تحديث الواجهة
    function renderUI(data) {
        document.getElementById('userFullName').innerText = data.fullname || "Whiter Member";
        document.getElementById('userUsername').innerText = `@${data.username}`;
        document.getElementById('userBio').innerText = data.bio || "No bio yet.";
        document.getElementById('userAvatar').src = data.profilePic || `https://ui-avatars.com/api/?name=${data.username}&background=00FF88&color=000`;
        
        if(data.bannerURL) document.getElementById('userBanner').src = data.bannerURL;
        if(data.isVerified) document.getElementById('verifyBadge')?.classList.remove('hidden');

        document.getElementById('followersCount').innerText = data.followers?.length || 0;
        document.getElementById('followingCount').innerText = data.following?.length || 0;

        if (data.status?.note?.text) {
            const noteArea = document.getElementById('userNoteDisplay');
            if(noteArea) {
                noteArea.classList.remove('hidden');
                document.getElementById('noteText').innerText = data.status.note.text;
            }
        }

        if (data.status?.music?.title) {
            const musicArea = document.getElementById('userMusicDisplay');
            if(musicArea) {
                musicArea.classList.remove('hidden');
                document.getElementById('musicTrack').innerText = `${data.status.music.title} - ${data.status.music.artist}`;
            }
        }
    }

    // 5. نظام رفع الستوري الآمن (Server-Side Upload)
    // لا يوجد أي ذكر لكلوديناري هنا لضمان السرية
    const handleSecureUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // إظهار مؤشر تحميل بسيط
        const addBtn = document.getElementById('addStoryBtn');
        const originalHTML = addBtn.innerHTML;
        addBtn.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i>`;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('uid', currentUser.uid);
        formData.append('username', profileData.username);
        formData.append('profilePic', profileData.profilePic);

        try {
            const res = await fetch('/api/features/stories/secure-upload', {
                method: 'POST',
                body: formData // إرسال الملف مباشرة للسيرفر
            });

            if (res.ok) {
                location.reload();
            } else {
                console.error("Upload failed at server gate.");
                addBtn.innerHTML = originalHTML;
            }
        } catch (err) {
            console.error("Network Error:", err);
            addBtn.innerHTML = originalHTML;
        }
    };

    // 6. نظام المتابعين
    window.openFollowersModal = async (type) => {
        const modal = document.getElementById('followModal');
        const list = document.getElementById('modalList');
        const title = document.getElementById('modalTitle');
        
        modal.classList.remove('hidden');
        title.innerText = type === 'followers' ? 'Followers' : 'Following';
        list.innerHTML = '<div class="text-[#00FF88] text-center animate-pulse py-4 italic">Fetching data...</div>';

        const res = await fetch(`/api/features/followers-list/${currentUser.uid}`);
        const result = await res.json();
        
        list.innerHTML = '';
        result.data.forEach((person, index) => {
            setTimeout(() => {
                const div = document.createElement('div');
                div.className = "flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5 animate-pop";
                div.innerHTML = `
                    <img src="${person.profilePic || 'https://via.placeholder.com/40'}" class="w-10 h-10 rounded-xl object-cover border border-[#00FF88]/20">
                    <div class="flex-1">
                        <p class="text-white font-bold text-sm leading-none">${person.fullname}</p>
                        <p class="text-gray-500 text-[10px] mt-1">@${person.username}</p>
                    </div>
                `;
                list.appendChild(div);
            }, index * 80);
        });
    };

    window.closeModal = () => {
        document.getElementById('followModal').classList.add('hidden');
    };

    // 7. نظام الموسيقى
    const addMusicStatus = async () => {
        const track = prompt("What's on your mind? (Song Name):");
        if(!track) return;

        await fetch('/api/features/update-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                uid: currentUser.uid,
                type: 'music',
                data: { title: track, artist: "Spotify Track", url: "#", cover: "#" }
            })
        });
        location.reload();
    };

    // 8. فحص الستوري
    async function checkStories(uid) {
        const res = await fetch(`/api/features/stories/feed/${uid}`);
        const result = await res.json();
        if(result.data && result.data.length > 0) {
            document.getElementById('storyRing').classList.add('story-active');
        }
    }

    // 9. مستمعو الأحداث
    document.addEventListener('click', (e) => {
        const target = e.target;

        // عند الضغط على زر إضافة ستوري، نفتح اختيار الملفات
        if (target.id === 'addStoryBtn' || target.closest('#addStoryBtn')) {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*,video/*';
            fileInput.onchange = handleSecureUpload;
            fileInput.click();
        }

        if (target.id === 'addMusicBtn' || target.closest('#addMusicBtn')) {
            addMusicStatus();
        }
        if (target.classList.contains('tab-btn')) {
            switchTab(target.getAttribute('data-tab'), target);
        }
    });

    // 10. التبويبات
    async function switchTab(tabName, btn) {
        document.querySelectorAll('.tab-btn').forEach(b => {
            b.classList.remove('tab-active', 'text-[#00FF88]', 'border-b-2', 'border-[#00FF88]');
            b.classList.add('text-on-surface-variant');
        });

        btn.classList.add('tab-active', 'text-[#00FF88]', 'border-b-2', 'border-[#00FF88]');
        btn.classList.remove('text-on-surface-variant');

        const content = document.getElementById('tabContent');
        content.innerHTML = '<div class="col-span-3 text-center py-10 text-[#00FF88] animate-pulse italic">Accessing records...</div>';

        try {
            const res = await fetch(`/api/features/profile-tabs/${currentUser.uid}?tab=${tabName}`);
            const result = await res.json();
            
            if (result.data.length === 0) {
                content.innerHTML = `<div class="col-span-3 text-center py-20 text-gray-600">No ${tabName} found.</div>`;
            } else {
                content.innerHTML = `<div class="col-span-3 text-center py-20 text-white">Displaying ${tabName}...</div>`;
            }
        } catch (err) {
            content.innerHTML = `<div class="col-span-3 text-center py-20 text-red-500">Error.</div>`;
        }
    }
});
// ==========================================

// 1. QUẢN LÝ HIỂN THỊ GÓC PHẢI

// HỖ TRỢ KHÁCH & THÀNH VIÊN

// ==========================================



document.addEventListener("DOMContentLoaded", () => {

    updateAuthDisplay();

    renderLeaderboard();



    // TỰ ĐỘNG KHỞI TẠO TẤT CẢ CÁC MODULE KHI TRANG VỪA LOAD

    setTimeout(() => {

        if (typeof renderMoodStation === 'function') {

            renderMoodStation();

        }

        if (typeof renderDailyPlanner === 'function') {

            renderDailyPlanner();

        }

    }, 100);

});



function updateAuthDisplay() {

    const authContainer = document.getElementById("auth-container");

    if (!authContainer) return;



    const savedUser = localStorage.getItem("cyberUser");

    let user = null;

    if (savedUser) { try { user = JSON.parse(savedUser); } catch (e) { user = null; } }



    const currentScore = typeof window.getGlobalScore === 'function' ? window.getGlobalScore() : 0;



    // Nếu đã đăng nhập thành công bằng tài khoản

    if (user && user.loggedIn === true) {

        const displayName = user.name || user.email || "Thành viên";

        const displayClass = user.classRoom || "Học sinh";

        authContainer.innerHTML = `

            <div class="flex items-center gap-3 bg-slate-800/90 border border-emerald-500/40 px-3.5 py-2 rounded-2xl shadow-lg">

                <div>

                    <div class="text-xs font-bold text-white">${escapeHTML(displayName)}</div>

                    <div class="text-[10px] text-slate-400">Lớp: <span class="text-cyan-400 font-semibold">${escapeHTML(displayClass)}</span></div>

                </div>

                <span class="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-xl font-bold" id="user-score">${currentScore} CCS</span>

                <button type="button" onclick="openProfileEditor()" class="text-cyan-300 hover:text-white text-xs cursor-pointer ml-1 p-1" title="Chỉnh sửa hồ sơ" aria-label="Chỉnh sửa hồ sơ"><i class="fa-solid fa-pen-to-square"></i></button>

                <button onclick="handleLogout()" class="text-slate-400 hover:text-red-400 text-xs cursor-pointer ml-1" title="Đăng xuất">

                    <i class="fa-solid fa-right-from-bracket"></i>

                </button>

            </div>

        `;

        return;

    }



    // Nếu là Khách Google (Không tham gia xếp hạng)

    authContainer.innerHTML = `

        <div class="flex items-center gap-3 bg-slate-800/90 border border-slate-700/60 px-3.5 py-2 rounded-2xl shadow-lg">

            <div>

                <div class="text-xs font-bold text-slate-200">Khách Google</div>

                <div class="text-[10px] text-slate-400">Chưa cập nhật</div>

            </div>

            <span class="text-xs bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2.5 py-1 rounded-xl font-bold" id="user-score">${currentScore} CCS</span>

            <a href="login.html" class="bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ml-1">

                <i class="fa-solid fa-user-astronaut"></i> Đăng Nhập

            </a>

        </div>

    `;

}



// Chỉnh sửa hồ sơ trên cả điện thoại và máy tính, không sửa điểm CCS.
window.openProfileEditor = function () {
    let user;
    try { user = JSON.parse(localStorage.getItem('cyberUser') || 'null'); } catch (_) { user = null; }
    if (!user || !user.loggedIn || user.loginMethod !== 'google') {
        alert('Vui lòng đăng nhập Google để chỉnh sửa hồ sơ.'); return;
    }
    const previous = document.getElementById('ccp-profile-modal');
    if (previous) previous.remove();
    const modal = document.createElement('div');
    modal.id = 'ccp-profile-modal';
    modal.className = 'fixed inset-0 z-[10001] bg-slate-950/85 flex items-center justify-center p-4';
    modal.innerHTML = `
      <div role="dialog" aria-modal="true" aria-labelledby="ccp-profile-title" class="w-full max-w-md max-h-[90vh] overflow-y-auto bg-slate-900 border border-cyan-500/40 rounded-2xl p-5 text-white shadow-2xl">
        <div class="flex justify-between items-center mb-4"><h2 id="ccp-profile-title" class="font-bold text-lg">Chỉnh sửa hồ sơ</h2><button type="button" id="ccp-profile-close" aria-label="Đóng" class="px-3 py-1 rounded-lg bg-slate-700">✕</button></div>
        <form id="ccp-profile-form" class="space-y-3">
          <label class="block text-sm">Họ và tên <input name="name" maxlength="100" required class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-600 p-3 text-white" /></label>
          <label class="block text-sm">Lớp <input name="classRoom" maxlength="40" required class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-600 p-3 text-white" /></label>
          <label class="block text-sm">Trường <input name="school" maxlength="150" required class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-600 p-3 text-white" /></label>
          <label class="block text-sm">Tỉnh/Thành phố <input name="province" maxlength="100" required class="mt-1 w-full rounded-lg bg-slate-800 border border-slate-600 p-3 text-white" /></label>
          <p class="text-xs text-slate-400">Gmail và điểm CCS được giữ nguyên.</p>
          <p id="ccp-profile-error" role="alert" class="text-sm text-rose-300 hidden"></p>
          <button type="submit" id="ccp-profile-save" class="w-full rounded-xl bg-cyan-600 hover:bg-cyan-500 p-3 font-bold">Lưu thay đổi</button>
        </form>
      </div>`;
    document.body.appendChild(modal);
    const form = modal.querySelector('#ccp-profile-form');
    form.elements.name.value = user.name || '';
    form.elements.classRoom.value = user.classRoom || user.className || '';
    form.elements.school.value = user.school || user.schoolName || '';
    form.elements.province.value = user.province || user.city || user.provinceName || '';
    const close = () => modal.remove();
    modal.querySelector('#ccp-profile-close').addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    form.addEventListener('submit', async e => {
        e.preventDefault();
        const values = {
            name: form.elements.name.value.trim(),
            classRoom: form.elements.classRoom.value.trim(),
            school: form.elements.school.value.trim(),
            province: form.elements.province.value.trim()
        };
        if (Object.values(values).some(v => !v)) return;
        const save = modal.querySelector('#ccp-profile-save');
        const errorBox = modal.querySelector('#ccp-profile-error');
        save.disabled = true; save.textContent = 'Đang lưu...';
        errorBox.classList.add('hidden');
        try {
            if (!window.db || typeof firebase === 'undefined' || !firebase.apps.length) throw new Error('Chưa kết nối Firebase.');
            const authUser = firebase.auth().currentUser;
            const latest = JSON.parse(localStorage.getItem('cyberUser') || 'null');
            if (!authUser || !authUser.email || !latest || !latest.loggedIn || latest.loginMethod !== 'google' ||
                latest.uid !== authUser.uid || latest.email?.toLowerCase() !== authUser.email.toLowerCase()) {
                throw new Error('Phiên đăng nhập đã thay đổi. Vui lòng đăng nhập lại.');
            }
            // Đợi mọi lượt đồng bộ điểm đang chạy trước khi cập nhật hồ sơ.
            if (typeof ccsSyncQueue !== 'undefined') await ccsSyncQueue.catch(() => {});
            const docId = authUser.email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
            const docRef = window.db.collection('users').doc(docId);
            await window.db.runTransaction(async tx => {
                const snap = await tx.get(docRef);
                if (snap.exists && snap.data().uid && snap.data().uid !== authUser.uid) {
                    throw new Error('Hồ sơ này thuộc tài khoản khác.');
                }
                tx.set(docRef, {
                    uid: authUser.uid, name: values.name, className: values.classRoom,
                    school: values.school, province: values.province,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });
            });
            // Cập nhật cả hồ sơ theo UID để lần đăng nhập sau không lấy lại tên cũ.
            // Chỉ cập nhật trường hồ sơ, không chạm tới CCS.
            await window.db.collection('users').doc(authUser.uid).set({
                uid: authUser.uid, email: authUser.email.toLowerCase(),
                name: values.name, classRoom: values.classRoom,
                school: values.school, province: values.province,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
            const stillCurrent = JSON.parse(localStorage.getItem('cyberUser') || 'null');
            if (stillCurrent && stillCurrent.uid === authUser.uid) {
                Object.assign(stillCurrent, values, {className: values.classRoom});
                localStorage.setItem('cyberUser', JSON.stringify(stillCurrent));
            }
            updateAuthDisplay();
            if (typeof renderLeaderboard === 'function') renderLeaderboard();
            if (typeof window.initPersonalLeaderboardListener === 'function') window.initPersonalLeaderboardListener();
            close();
            alert('Đã lưu thông tin hồ sơ.');
        } catch (err) {
            console.error('Lỗi lưu hồ sơ:', err);
            errorBox.textContent = 'Chưa lưu được: ' + (err.message || 'Vui lòng thử lại.');
            errorBox.classList.remove('hidden');
        } finally {
            save.disabled = false; save.textContent = 'Lưu thay đổi';
        }
    });
};

async function handleLogout() {
    try {
        if (typeof firebase !== "undefined" && firebase.apps.length) {
            await firebase.auth().signOut();
        }

        localStorage.removeItem("cyberUser");
        sessionStorage.removeItem("guestScore");

        updateAuthDisplay();
        refreshScoreDisplay(0);
    } catch (error) {
        console.error("Lỗi đăng xuất:", error);
        alert("Chưa thể đăng xuất. Vui lòng thử lại.");
    }
}



function showLoginReminder() {

    let notice = document.getElementById("login-reminder");

    if (!notice) {

        notice = document.createElement("div");

        notice.id = "login-reminder";

        notice.className = "fixed top-20 left-1/2 -translate-x-1/2 z-[9999] bg-slate-900/95 border border-amber-400/40 text-slate-200 px-4 py-3 rounded-xl shadow-2xl text-xs backdrop-blur-md transition-all duration-300";

        document.body.appendChild(notice);

    }

    notice.innerHTML = `

        <div class="flex items-center gap-2">

            <span class="text-amber-400">⚠️</span>

            <span>Bạn cần đăng nhập để lưu điểm cho lần sau nhé.</span>

        </div>

    `;

    notice.classList.remove("hidden");

    clearTimeout(window.loginReminderTimer);

    window.loginReminderTimer = setTimeout(() => {

        notice.classList.add("hidden");

    }, 3500);

}



function refreshScoreDisplay(score) {

    score = Number(score) || 0;

    const ids = ["user-score", "score", "current-score", "ccs-score", "profile-score"];

    ids.forEach(id => {

        const element = document.getElementById(id);

        if (element) element.textContent = score + " CCS";

    });

    document.querySelectorAll("[data-user-score]").forEach(element => {

        element.textContent = score + " CCS";

    });

}



function escapeHTML(value) {

    return String(value || "")

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}



// ==========================================

// 2. BẢNG XẾP HẠNG CÁ NHÂN TỪ FIREBASE (Dán hàm mới vào đây)
// ==========================================
async function renderLeaderboard() {
    const container = document.getElementById('leaderboard-list');
    if (!container) return;

    container.innerHTML = `<div class="text-center text-slate-400 py-6 text-xs">Đang tải bảng xếp hạng cá nhân...</div>`;

    try {
        if (!window.db) {
            container.innerHTML = `<div class="text-center text-slate-400 py-6 text-xs">Chưa kết nối cơ sở dữ liệu.</div>`;
            return;
        }

        const snapshot = await window.db.collection("users")
            .orderBy("ccs", "desc")
            .limit(5)
            .get();

        if (snapshot.empty) {
            container.innerHTML = `<div class="text-center text-slate-400 py-6 text-xs italic">Chưa có dữ liệu xếp hạng. Hãy là người đầu tiên ghi danh!</div>`;
            return;
        }

        let html = '';
        snapshot.forEach((doc, idx) => {
            const data = doc.data();
            const rank = idx + 1;
            let rankBadge = `HẠNG ${rank}`;
            let rankClass = 'bg-slate-800 text-slate-300 border-slate-700';

            if (rank === 1) {
                rankBadge = '🥇 HẠNG 1';
                rankClass = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
            } else if (rank === 2) {
                rankBadge = '🥈 HẠNG 2';
                rankClass = 'bg-amber-600/20 text-amber-200 border-amber-600/40';
            } else if (rank === 3) {
                rankBadge = '🥉 HẠNG 3';
                rankClass = 'bg-orange-600/20 text-orange-300 border-orange-600/40';
            }

            html += `
                <div class="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 shadow-xl flex items-center justify-between mb-3 hover:border-cyan-500/50 transition-all">
                    <div class="flex items-center gap-3">
                        <span class="px-3 py-1 rounded-xl text-xs font-black border ${rankClass}">${rankBadge}</span>
                        <div>
                            <h4 class="text-white font-bold text-xs">${escapeHTML(data.name || "Thành viên")}</h4>
                            <p class="text-[10px] text-cyan-400">Lớp: ${escapeHTML(data.className || "Học sinh")}</p>
                        </div>
                    </div>
                    <div class="text-emerald-400 font-black text-xs">${Number(data.ccs || 0).toLocaleString()} CCS</div>
                </div>
            `;
        });

        container.innerHTML = html;
    } catch (error) {
        console.log("Lỗi tải bảng xếp hạng cá nhân:", error);
        container.innerHTML = `<div class="text-center text-red-400 py-6 text-xs">Không thể tải dữ liệu xếp hạng.</div>`;
    }
}


// ==========================================

// 3. CÁC HÀM TIỆN ÍCH (MODAL, MOOD, MUSIC)

// ==========================================



function selectMood(mood) {

    const quotes = {

        happy: "🔥 Năng lượng cực cao! Kích hoạt chế độ bứt phá ngày mới!",

        chill: "🌿 Tâm trạng bình yên, rất phù hợp để tập trung sáng tạo!",

        stressed: "☕ Hít một hơi thật sâu... Mọi thứ rồi sẽ ổn thôi, cố lên nhé!",

        tired: "😴 Bạn đã vất vả rồi. Thả lỏng cơ thể và nghe một bản nhạc nhẹ nhé!"

    };

    const moodElem = document.getElementById('mood-quote');

    if (moodElem) moodElem.innerText = quotes[mood] || "";



    const audio = document.getElementById('bg-audio');

    if (audio) audio.play();

}



function toggleMusic() {

    const audio = document.getElementById('bg-audio');

    const playBtn = document.getElementById('play-btn');

    if (!audio) return;



    if (audio.paused) {

        audio.play();

        if (playBtn) playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';

    } else {

        audio.pause();

        if (playBtn) playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';

    }

}



function showClassDetails(classId) {

    const cls = classesData.find(c => c.id === classId);

    if (!cls) return;



    const modal = document.getElementById('class-detail-modal');

    const content = document.getElementById('modal-content');

    if (!modal || !content) return;



    content.innerHTML = `

        <div class="text-center mb-6">

            <div class="text-6xl mb-3 filter drop-shadow-[0_0_15px_rgba(34,211,238,0.5)] animate-bounce [animation-duration:2s]">${cls.icon}</div>

            <span class="px-3.5 py-1 rounded-full text-xs font-black border ${cls.rankClass} uppercase tracking-wider inline-block mb-2">

                ${cls.rankText}

            </span>

            <h3 class="text-2xl font-black text-white tracking-wide">${cls.name}</h3>

            <p class="text-xs text-indigo-400 font-semibold mt-0.5">${cls.title}</p>

            <p class="text-xs text-slate-400 italic mt-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800">${cls.slogan || 'Sẵn sàng bứt phá!'}</p>

        </div>

        <div class="grid grid-cols-3 gap-3 mb-6 text-center">

            <div class="bg-slate-950 p-3 rounded-2xl border border-slate-800">

                <div class="text-[10px] text-slate-400 uppercase font-semibold">Tổng Điểm</div>

                <div class="text-base font-black text-emerald-400 mt-1">${cls.score.toLocaleString()} CCS</div>

            </div>

            <div class="bg-slate-950 p-3 rounded-2xl border border-slate-800">

                <div class="text-[10px] text-slate-400 uppercase font-semibold">Chuỗi Check-in</div>

                <div class="text-base font-black text-amber-400 mt-1">🔥 ${cls.streak || 10} Ngày</div>

            </div>

            <div class="bg-slate-950 p-3 rounded-2xl border border-slate-800">

                <div class="text-[10px] text-slate-400 uppercase font-semibold">Thành Viên</div>

                <div class="text-base font-black text-cyan-400 mt-1">👥 ${cls.members || 40} Học sinh</div>

            </div>

        </div>

        <button onclick="closeClassModal()" class="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30 cursor-pointer">

            Đóng Cửa Sổ

        </button>

    `;

    modal.classList.remove('hidden');

}



function closeClassModal() {

    const modal = document.getElementById('class-detail-modal');

    if (modal) modal.classList.add('hidden');

}



// ==========================================

// 4. HÀM CHUYỂN TAB TRÊN HEADER NAVIGATION

// ==========================================

window.switchTab = function(tabId) {

    const tabs = ['dashboard', 'planner', 'quests', 'wall', 'ethics'];

   

    tabs.forEach(t => {

        const sec = document.getElementById(`tab-${t}`);

        const nav = document.getElementById(`nav-${t}`);

        if (sec) sec.classList.add('hidden');

        if (nav) nav.className = "px-4 py-2 rounded-xl text-sm font-bold transition-all text-slate-400 hover:text-white cursor-pointer";

    });



    const activeSec = document.getElementById(`tab-${tabId}`);

    const activeNav = document.getElementById(`nav-${tabId}`);

    if (activeSec) activeSec.classList.remove('hidden');

    if (activeNav) activeNav.className = "px-4 py-2 rounded-xl text-sm font-bold transition-all text-white bg-indigo-600 shadow-md cursor-pointer";



    if (tabId === 'quests') {

        const container = document.getElementById('scenario-container') || document.getElementById('tab-quests');

        if (container) {

            if (typeof window.renderQuestsModule === 'function') window.renderQuestsModule(container.id);

            else if (typeof window.renderScenarioModule === 'function') window.renderScenarioModule(container.id);

            else if (typeof renderQuestsModule === 'function') renderQuestsModule(container.id);

        }

    }

    else if (tabId === 'wall') {

        const container = document.getElementById('kindness-module-container') || document.getElementById('tab-wall');

        if (container) {

            if (typeof window.renderKindnessModule === 'function') window.renderKindnessModule(container.id);

            else if (typeof renderKindnessModule === 'function') renderKindnessModule(container.id);

        }

    }

    else if (tabId === 'ethics') {

        const container = document.getElementById('ethics-module-container') || document.getElementById('tab-ethics');

        if (container) {

            if (typeof window.renderEthicsLogModule === 'function') window.renderEthicsLogModule(container.id);

            else if (typeof renderEthicsLogModule === 'function') renderEthicsLogModule(container.id);

        }

    }

    else if (tabId === 'planner') {

        const container = document.getElementById('planner-content') || document.getElementById('tab-planner');

        if (container) {

            if (typeof window.renderDailyPlanner === 'function') window.renderDailyPlanner(container.id);

            else if (typeof window.renderPlannerModule === 'function') window.renderPlannerModule(container.id);

            else if (typeof renderDailyPlanner === 'function') renderDailyPlanner(container.id);

        }

    }



    if (tabId === 'dashboard' && typeof window.initPersonalLeaderboardListener === 'function') {

        window.initPersonalLeaderboardListener();

    }

};



document.addEventListener("DOMContentLoaded", () => {

    setTimeout(() => {

        if (typeof window.switchTab === 'function') {

            window.switchTab('dashboard');

        }

    }, 200);

});



// ==========================================

// 5. ĐỒNG BỘ VÀ CỘNG ĐIỂM CHUẨN HOÁ TOÀN CỤC

// (CHỈ THÀNH VIÊN ĐÃ ĐĂNG NHẬP MỚI ĐƯỢC TÍNH ĐIỂM XẾP HẠNG)

// ==========================================

window.getGlobalScore = function() {

    const guest = Number(sessionStorage.getItem("guestScore") || 0);

    const savedUser = localStorage.getItem("cyberUser");

    let userScore = 0;

    if (savedUser) {

        try {

            const u = JSON.parse(savedUser);

            if (u && u.loggedIn) userScore = Number(u.score || 0);

        } catch(e) {}

    }

    return savedUser ? userScore : guest;

};



// Đồng bộ điểm theo email (ID tài liệu đang dùng trên bảng xếp hạng).
// Đợi Firebase Auth xác nhận đăng nhập, tránh bỏ qua tài khoản cũ.
let ccsSyncQueue = Promise.resolve();

window.syncCCSToFirebase = function() {
    ccsSyncQueue = ccsSyncQueue.catch(() => {}).then(async () => {
        if (!window.db || typeof firebase === "undefined" || !firebase.apps.length) return;
        const authUser = firebase.auth().currentUser;
        let user;
        try { user = JSON.parse(localStorage.getItem("cyberUser") || "null"); }
        catch (_) { return; }
        if (!user || !user.loggedIn || user.loginMethod !== "google" ||
            !user.uid || !user.email || !authUser ||
            authUser.uid !== user.uid ||
            authUser.email?.toLowerCase() !== user.email.toLowerCase()) return;

        const email = user.email.toLowerCase();
        const docId = email.replace(/[^a-zA-Z0-9]/g, "_");
        const docRef = window.db.collection("users").doc(docId);
        const name = user.name || authUser.displayName || "Thành viên";
        const className = user.classRoom || "Chưa cập nhật";

        // Giữ số điểm lớn hơn khi khôi phục dữ liệu tài khoản cũ.
        const syncedScore = await window.db.runTransaction(async transaction => {
            const doc = await transaction.get(docRef);
            const remoteScore = doc.exists ? Number(doc.data().ccs || 0) : 0;
            const latest = JSON.parse(localStorage.getItem("cyberUser") || "null");
            if (!latest || latest.uid !== authUser.uid ||
                latest.email?.toLowerCase() !== email) return null;
            const score = Math.max(0, remoteScore, Number(latest.score || 0));
            transaction.set(docRef, {
                uid: authUser.uid,
                name,
                className,
                ccs: score,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
            return score;
        });

        if (syncedScore === null) return;
        const latest = JSON.parse(localStorage.getItem("cyberUser") || "null");
        if (latest && latest.uid === authUser.uid &&
            latest.email?.toLowerCase() === email) {
            latest.score = Math.max(Number(latest.score || 0), syncedScore);
            localStorage.setItem("cyberUser", JSON.stringify(latest));
            updateAuthDisplay();
            refreshScoreDisplay(latest.score);
        }
        if (typeof window.initPersonalLeaderboardListener === "function") {
            window.initPersonalLeaderboardListener();
        } else if (typeof renderLeaderboard === "function") {
            renderLeaderboard();
        }
    }).catch(err => console.error("Lỗi đồng bộ điểm CCS:", err));
    return ccsSyncQueue;
};

window.addScore = function(pointsToAdd) {
    const points = Number(pointsToAdd) || 0;
    if (!Number.isFinite(points) || points <= 0) return;

    let user;
    try { user = JSON.parse(localStorage.getItem("cyberUser") || "null"); }
    catch (_) { user = null; }

    if (user && user.loggedIn) {
        user.score = (Number(user.score) || 0) + points;
        localStorage.setItem("cyberUser", JSON.stringify(user));
    } else {
        const guestScore = Number(sessionStorage.getItem("guestScore") || 0);
        sessionStorage.setItem("guestScore", String(guestScore + points));
    }

    const score = window.getGlobalScore();
    updateAuthDisplay();
    refreshScoreDisplay(score);
    if (user && user.loggedIn) window.syncCCSToFirebase();
};

// Đồng bộ điểm cũ ngay khi Firebase xác nhận phiên đăng nhập Google.
document.addEventListener("DOMContentLoaded", () => {
    if (typeof firebase !== "undefined" && firebase.apps.length) {
        firebase.auth().onAuthStateChanged(authUser => {
            if (authUser) window.syncCCSToFirebase();
        });
    }
});

document.addEventListener("DOMContentLoaded", () => {

    if (typeof updateAuthDisplay === 'function') {

        updateAuthDisplay();

    }

});

// ==========================================

// HÀM RESET TOÀN BỘ HỆ THỐNG (CÓ MẬT KHẨU BẢO MẬT & VÉT SẠCH DỮ LIỆU)

// ==========================================

window.resetAllPagesAndSystem = async function() {

    // 1. Yêu cầu nhập mật khẩu bảo mật Admin

    const adminPass = prompt("🔒 Vui lòng nhập mật khẩu Admin để reset hệ thống:");

   

    // Bạn có thể đổi mật khẩu tại đây nếu muốn:

    const SECRET_PASSWORD = "admin020406";



    if (adminPass !== SECRET_PASSWORD) {

        alert("❌ Sai mật khẩu! Bạn không có quyền reset hệ thống.");

        return;

    }



    // 2. Xác nhận lại lần cuối trước khi xóa

    if (!confirm("⚠️ XÁC NHẬN LẦN CUỐI:\nThao tác này sẽ xóa sạch toàn bộ dữ liệu trên tất cả các module, Firebase và trình duyệt. Bạn có chắc chắn muốn tiếp tục không?")) {

        return;

    }



    try {

        console.log("Đang tiến hành dọn dẹp dữ liệu trên Firebase...");

       

        // Danh sách các collection trên Firestore cần xóa sạch (bao gồm cả "tin nhắn tử tế")

        const collectionsToClear = [

            "ethics_logs",

            "tin nhắn tử tế",

            "kindness",

            "kindness_logs",

            "wall_posts",

            "mood_logs",

            "checkin_logs",

            "users",

            "class_scores",

            "leaderboard",

            "expert_logs"

        ];



        if (window.db) {

            for (let colName of collectionsToClear) {

                try {

                    const snapshot = await window.db.collection(colName).get();

                    if (!snapshot.empty) {

                        const batch = window.db.batch();

                        snapshot.forEach((doc) => {

                            batch.delete(doc.ref);

                        });

                        await batch.commit();

                        console.log(`Đã xóa sạch collection: ${colName}`);

                    }

                } catch (e) {

                    console.warn(`Bỏ qua collection ${colName} hoặc chưa tồn tại.`);

                }

            }

        }



        // 3. Xóa toàn bộ LocalStorage, SessionStorage và Cookie trên trình duyệt

        localStorage.clear();

        sessionStorage.clear();

        document.cookie.split(";").forEach(function(c) {

            document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");

        });



        console.log("Đã xóa sạch bộ nhớ trình duyệt thành công!");



        alert("🎉 ĐÃ RESET TOÀN BỘ HỆ THỐNG THÀNH CÔNG!\nTrang web đã hoàn toàn sạch sẽ, sẵn sàng cho bạn đem đi thi.");

        location.reload(); // Tải lại trang ở trạng thái ban đầu

    } catch (error) {

        console.error("Lỗi khi reset hệ thống:", error);

        alert("Có lỗi xảy ra khi kết nối Firebase. Vui lòng kiểm tra lại mạng!");

    }

};
// Tự làm mới bảng xếp hạng khi dữ liệu Firebase thay đổi
document.addEventListener("DOMContentLoaded", function () {
    if (!window.db) {
        console.error("Chưa kết nối Firestore để theo dõi điểm CCS");
        return;
    }

    window.db.collection("users")
        .orderBy("ccs", "desc")
        .limit(5)
        .onSnapshot(
            function () {
                if (typeof renderLeaderboard === "function") {
                    renderLeaderboard();
                }
            },
            function (error) {
                console.error("Lỗi cập nhật bảng xếp hạng:", error);
            }
        );
});
// Tạm vô hiệu hóa chức năng reset toàn bộ hệ thống
window.resetAllPagesAndSystem = function () {
    alert("Chức năng đặt lại toàn bộ hệ thống đã bị vô hiệu hóa.");
};
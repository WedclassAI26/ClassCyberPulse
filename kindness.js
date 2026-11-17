// ==========================================

// MÔ-ĐUN: TRẠM TỬ TẾ (TÍCH HỢP FIREBASE CLOUD REALTIME)

// ==========================================

let kindnessMessages = [];

let activeReportMsgId = null;

// 1. TẢI DỮ LIỆU TỪ FIREBASE (HOẶC LOCALSTORAGE NẾU NGOẠI TUYẾN)

function initKindnessRealtimeListener() {

    if (window.db) {

        // Tải Realtime từ Cloud Firestore

        window.db.collection("kindness_messages")

            .orderBy("createdAt", "desc")

            .onSnapshot((snapshot) => {

                const cloudMsgs = [];

                snapshot.forEach((doc) => {

                    const data = doc.data();

                    cloudMsgs.push({

                        id: doc.id,
senderId: data.senderId || null,
                        sender: data.sender || "Khách",

                        receiver: data.receiver || "Tất cả bạn bè",

                        content: data.content || "",
                        attachmentUrl: data.attachmentUrl || "",
attachmentName: data.attachmentName || "",
attachmentType: data.attachmentType || "",



                        aiComment: data.aiComment || "🤖 AI: ✨ Lời chúc tuyệt vời!",

                        likes: Array.isArray(data.likes) ? data.likes : [],

                        reports: Array.isArray(data.reports) ? data.reports : [],

                        hashtag: data.hashtag || "#LanTỏa",

                        date: data.date || new Date().toISOString().split('T')[0],

                        time: data.time || new Date().toTimeString().substring(0, 5),

                        createdAt: data.createdAt || Date.now()

                    });

                });

                kindnessMessages = cloudMsgs;

                // Sao lưu bản sao về localStorage

                try {

                    localStorage.setItem("kindness_messages_data", JSON.stringify(kindnessMessages));

                } catch(e){}

                renderZaloFeed();
                updateKindnessAmbassadors();

            }, (error) => {

                console.error("Lỗi Firestore Snapshot:", error);

                loadFromLocalStorage();

            });

    } else {

        loadFromLocalStorage();

    }

}

function loadFromLocalStorage() {

    try {

        const saved = localStorage.getItem("kindness_messages_data");

        if (saved) {

            kindnessMessages = JSON.parse(saved);

        } else {

            kindnessMessages = [

                {

                    id: "1",

                    sender: "Từ Lớp 11A1",

                    receiver: "Lớp 10A2",

                    content: "Chào mừng các em 10A2 gia nhập hành trình lan tỏa năng lượng tích cực!",

                    aiComment: "🤖 AI: ★ Chào mừng ấm áp!",

                    likes: ["Bạn Nam (11A1)", "Bạn Chi (12A1)"],

                    reports: [],

                    hashtag: "#ChàoMừng",

                    date: "2026-08-19",

                    time: "08:15",

                    createdAt: 1787130900000

                }

            ];

        }

    } catch (e) {

        kindnessMessages = [];

    }

    renderZaloFeed();
    updateKindnessAmbassadors();

}

async function saveMessageToCloudOrLocal(newMessage) {
    if (!window.db) throw new Error("Firebase chưa kết nối. Không cộng CCS.");
    await window.db.collection("kindness_messages").add(newMessage);
    showKindnessStatus("✔️ Đã lưu lời chúc thành công! (+1 CCS)", "text-emerald-400");
}

function fallbackSaveLocal(newMessage) {

    kindnessMessages.unshift(newMessage);

    try {

        localStorage.setItem("kindness_messages_data", JSON.stringify(kindnessMessages));

        localStorage.setItem("kindness_sync_trigger", Date.now().toString());

    } catch (e) {}

    renderZaloFeed();

    showKindnessStatus("✅ Lời chúc đã lưu nội bộ! (+1 CCS)", "text-emerald-400");

}

function updateMessageInCloudOrLocal(msgId, updateData) {

    if (window.db) {

        window.db.collection("kindness_messages").doc(String(msgId)).update(updateData)

            .catch((err) => {

                console.error("Lỗi cập nhật Firestore:", err);

                saveAndBroadcastLocal();

            });

    } else {

        saveAndBroadcastLocal();

    }

}


async function deleteMessageFromCloudOrLocal(msgId) {
    if (window.db) {
        try {
            await window.db
                .collection("kindness_messages")
                .doc(String(msgId))
                .delete();

            showKindnessStatus(
                "🗑️ Đã xóa bài viết thành công!",
                "text-rose-400"
            );

        } catch (err) {
            console.error("Lỗi xóa trên Firestore:", err);

            showKindnessStatus(
                "❌ Không thể xóa bài trên Firebase!",
                "text-rose-400"
            );

            throw err;
        }
    } else {
        throw new Error("Firebase chưa kết nối. Không thể xóa bài.");
    }
}




function saveAndBroadcastLocal() {

    try {

        localStorage.setItem("kindness_messages_data", JSON.stringify(kindnessMessages));

        localStorage.setItem("kindness_sync_trigger", Date.now().toString());

    } catch (e) {}

    renderZaloFeed();

}

function getCurrentUserName() {

    const savedUser = localStorage.getItem("cyberUser");

    if (!savedUser) return "Bạn (Khách)";

    try {

        const u = JSON.parse(savedUser);

        return u.name || u.email || "Bạn (Khách)";

    } catch(e) {

        return "Bạn (Khách)";

    }

}

window.renderKindnessModule = function(containerId) {

    const targetId = containerId || 'kindness-module-container';

    let container = document.getElementById(targetId);

    if (!container) {

        container = document.getElementById('kindness-module-container') || 

                    document.getElementById('wall-messages') || 

                    document.getElementById('tab-wall');

    }

    if (!container) return;

    const isAdmin = typeof checkIsAdmin === 'function' ? checkIsAdmin() : false;

    // DỮ LIỆU SỰ KIỆN TỰ ĐỘNG THEO 12 THÁNG

    
const monthlyEvents = {
    1: {
        tag: "Chào Năm Mới – Khởi Đầu Tốt Đẹp",
        title: "Trao nhau những lời chúc an lành, gửi gắm hy vọng đầu năm, tiếp thêm động lực và cùng nhau viết nên những câu chuyện đẹp!"
    },

    2: {
        tag: "Mùa Xuân Yêu Thương & An Toàn Số",
        title: "Gửi lời chúc xuân ấm áp, sẻ chia niềm vui cùng mọi người, lan tỏa yêu thương và xây dựng những kết nối văn minh trên không gian mạng!"
    },

    3: {
        tag: "Tháng Thanh Niên – Khát Vọng Tuổi Trẻ",
        title: "Trao nhau những lời chúc tốt đẹp, tiếp thêm nhiệt huyết tuổi trẻ, cùng học tập, sáng tạo và lan tỏa những hành động ý nghĩa!"
    },

    4: {
        tag: "Tháng Sách – Tri Thức & Sáng Tạo",
        title: "Chia sẻ những cuốn sách hay, gửi nhau lời chúc và câu chuyện truyền cảm hứng, cùng khám phá tri thức và nuôi dưỡng những ước mơ đẹp!"
    },

    5: {
        tag: "Mùa Thi – Tri Ân & Trưởng Thành",
        title: "Gửi lời chúc may mắn trong mùa thi, tiếp thêm niềm tin cho nhau, cùng nỗ lực đạt kết quả tốt và lưu giữ những kỷ niệm đẹp của tuổi học trò!"
    },

    6: {
        tag: "Mùa Hè Xanh – Kết Nối Yêu Thương",
        title: "Trao nhau lời chúc mùa hè vui tươi, sẻ chia những trải nghiệm ý nghĩa, cùng làm việc tốt và lan tỏa năng lượng tích cực đến mọi người!"
    },

    7: {
        tag: "Tháng Tri Ân – Uống Nước Nhớ Nguồn",
        title: "Gửi những lời tri ân chân thành đến các thế hệ đi trước, sẻ chia lòng biết ơn, cùng nhau gìn giữ truyền thống và lan tỏa những nghĩa cử đẹp!"
    },

    8: {
        tag: "Chào Mùa Tựu Trường – Ươm Mầm Ước Mơ",
        title: "Gửi nhau lời chúc trước thềm năm học mới, tiếp thêm sự tự tin, cùng đặt những mục tiêu tốt đẹp và sẵn sàng cho hành trình khám phá tri thức!"
    },

    9: {
        tag: "Mùa Khai Trường – Trung Thu Yêu Thương",
        title: "Trao nhau lời chúc năm học mới, sẻ chia niềm vui đêm trăng, cùng vun đắp tình bạn đẹp và lan tỏa yêu thương trong mái trường thân yêu!"
    },

    10: {
        tag: "Tháng Yêu Thương – Tôn Vinh Phụ Nữ 20/10",
        title: "Gửi những lời chúc ngọt ngào đến bà, mẹ, cô giáo và các bạn nữ, trao nhau sự quan tâm, tiếp thêm niềm vui và cùng học tập thật tốt!"
    },

    11: {
        tag: "Tháng Tri Ân & Yêu Thương – 20/11",
        title: "Gửi ngàn lời tri ân đến thầy cô, trao nhau những lời chúc tốt đẹp, tiếp thêm niềm tin và cùng nhau chinh phục kỳ thi giữa kỳ!"
    },

    12: {
        tag: "Tháng Tổng Kết – Ước Mơ & Hy Vọng",
        title: "Gửi nhau lời chúc mùa lễ hội an lành, tiếp thêm động lực ôn tập, cùng nhìn lại những điều tốt đẹp và đón chờ một năm mới đầy hy vọng!"
    }
};

    // TỰ ĐỘNG LẤY THÁNG HIỆN TẠI

    const currentMonth = new Date().getMonth() + 1;

    const currentEvent = monthlyEvents[currentMonth] || monthlyEvents[9];

    container.innerHTML = `

        <div class="space-y-5 w-full">

        <!-- BANNER PHÁT ĐỘNG SỰ KIỆN: TUẦN LỄ TỬ TẾ -->

            <div class="mb-5 p-4 sm:p-5 bg-gradient-to-r from-rose-950/60 via-slate-900/90 to-purple-950/60 border-2 border-rose-500/40 rounded-3xl shadow-[0_0_30px_rgba(244,63,94,0.2)] backdrop-blur-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">

                <div class="absolute inset-0 bg-gradient-to-r from-transparent via-rose-500/10 to-transparent -translate-x-full animate-[shimmer_3s_infinite]"></div>

                <div class="flex items-center gap-4 relative z-10 text-center md:text-left">

                    <div class="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-400 flex items-center justify-center shadow-[0_0_20px_rgba(244,63,94,0.6)] animate-pulse shrink-0">

                        <i class="fa-solid fa-bullhorn text-2xl text-white"></i>

                    </div>

                    <div>

                        <div class="flex items-center justify-center md:justify-start gap-2">

                            <span class="bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">Sự Kiện Đặc Biệt</span>

                            <span class="text-xs text-amber-300 font-bold">⭐ Tuần Lễ Tử Tế </span>

                        </div>

                     <!-- THAY DÒNG 197 - 199 CŨ BẰNG ĐOẠN NÀY -->

<h3 id="banner-title" class="text-sm sm:text-base font-black text-white mt-1">

    "${currentEvent.title}"

</h3>

        <p class="text-xs text-slate-300 mt-0.5">Hãy chọn hashtag phù hợp và lan tỏa những thông điệp tích cực nhất để nhận điểm CCS nhé!</p>

    </div>

</div>

                <div class="relative z-10 shrink-0">

                    <span class="px-3.5 py-2 bg-slate-950/80 border border-rose-500/30 rounded-xl text-xs text-rose-300 font-bold flex items-center gap-1.5 shadow-md">

                        <i class="fa-solid fa-heart text-rose-400"></i> Đang diễn ra

                    </span>

                </div>

            </div>

            <!-- 1. KHUNG NHẬP LỜI CHÚC (ĐÃ ĐƯỢC KHÔI PHỤC ĐẦY ĐỦ) -->

            <div class="bg-slate-900/90 border border-cyan-500/40 p-4 rounded-3xl backdrop-blur-xl shadow-2xl">

                <div class="flex items-center justify-between mb-3">

                    <h3 class="text-sm font-black text-white flex items-center gap-2">

                        <i class="fa-solid fa-heart-circle-bolt text-rose-400 text-base"></i>

                        <span>Trạm Tử Tế (Kindness Station)</span>

                    </h3>

                    <div class="flex items-center gap-2">

                        ${isAdmin ? `

                            <button onclick="showReportListModal()" class="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-black px-3 py-1 rounded-full shadow-md transition flex items-center gap-1 cursor-pointer">

                                🚩 DSKH Báo Cáo (${countTotalReports()})

                            </button>

                            <span class="bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-black px-3 py-1 rounded-full shadow-md">🛡️ ADMIN</span>

                        ` : ''}

                        <span class="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold px-3 py-1 rounded-full">

                            ✨ +1 CCS / Lời chúc

                        </span>

                    </div>

                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">

                    <input type="text" id="kindness-receiver" placeholder="Gửi tới (Ví dụ: Lớp 11A1, Bạn Nam...)" 

                        class="bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-xs text-white px-4 py-2.5 rounded-xl outline-none">

                   <select id="kindness-hashtag" class="bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-xs text-slate-300 px-4 py-2.5 rounded-xl outline-none">

    <!-- Nhóm Chủ Đề Sự Kiện Chung -->

    <option value="#LanTỏaYêuThương">#LanTỏaYêuThương - Năng lượng tích cực hàng ngày</option>

    <option value="#TriÂnThầyCô">#TriÂnThầyCô - Tri ân thầy cô giáo</option>

    <option value="#ChúcThiTốt12">#ChúcThiTốt12 - Chúc anh chị khối 12 vượt cấp</option>

    <option value="#ĐoànKếtLớp">#ĐoànKếtLớp - Sức mạnh tập thể 11A1</option>

    <!-- Nhóm Ngày Lễ & Sự Kiệt Lớn Trong Năm -->

    <option value="#KhaiGiảng">#KhaiGiảng - Chào năm học mới rực rỡ</option>

    <option value="#20Tháng11">#20Tháng11 - Ngày Nhà Giáo Việt Nam</option>

    <option value="#TếtTrungThu">#TếtTrungThu - Đêm hội trăng rằm ý nghĩa</option>

    <option value="#26Tháng3">#26Tháng3 - Ngày Thành lập Đoàn TNCS Hồ Chí Minh</option>

    <option value="#HọcSinhSinhVien">#HọcSinhSinhVien - Ngày truyền thống HSSV (9/1)</option>

    <option value="#BếGiảng">#BếGiảng - Lưu giữ kỷ niệm mùa hè</option>

    <option value="#QuốcKhánh2Tháng9">#QuốcKhánh2Tháng9 - Tự hào tổ quốc Việt Nam</option>

    <option value="#27Tháng7">#27Tháng7 - Tri ân Thương binh Liệt sĩ</option>

    <option value="#ChúcMừngNămMới">#ChúcMừngNămMới - Mừng Xuân Ất Tỵ / Bính Ngọ</option>

</select>

                </div>

                <div class="flex flex-col sm:flex-row gap-3">

    <textarea id="kindness-input" rows="3" placeholder="Nhập lời nhắn gửi ngắn gọn chân thành tới bạn bè..."

        class="w-full bg-slate-950/80 border border-slate-800 focus:border-cyan-400 text-xs text-white p-3 rounded-xl resize-none outline-none"></textarea>

    <button id="btn-send-kindness" onclick="handleSendKindnessMessage()"

        class="sm:w-auto w-full px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shrink-0 shadow-lg">

        <i class="fa-solid fa-paper-plane text-xs"></i>

        <span>Gửi (+1 CCS)</span>

    </button>

</div>

                <!-- Tải ảnh minh họa lời chúc -->
                <div class="mt-3 rounded-xl border border-dashed border-cyan-500/40 bg-slate-950/60 p-3">
                    <label for="kindness-file-input" class="flex items-center gap-2 text-xs font-bold text-cyan-300 cursor-pointer w-fit">
                        <i class="fa-solid fa-image"></i> 📎 Chọn ảnh đính kèm (Không bắt buộc – JPG, PNG, WebP; tối đa 5 MB)
                    </label>
                    <input id="kindness-file-input" type="file" accept="image/jpeg,image/png,image/webp" class="block w-full mt-2 text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-700 file:px-3 file:py-2 file:text-white file:cursor-pointer" onchange="handleKindnessFileSelect(event)">
                    <div id="kindness-file-preview" class="hidden mt-3 items-center gap-3">
                        <img id="kindness-img-thumb" alt="Xem trước ảnh" class="hidden w-16 h-16 object-cover rounded-lg border border-slate-600">
                        <span id="kindness-filename" class="hidden"></span>
                        <button type="button" onclick="removeKindnessFile()" class="rounded-lg bg-rose-600/20 border border-rose-500/40 px-3 py-1.5 text-xs font-bold text-rose-300">✕ Bỏ ảnh</button>
                    </div>
                </div>

                <div id="kindness-status" class="mt-2 text-[11px] hidden"></div>

            </div>

            <!-- 2. KHUNG VINH DANH ĐẠI SỨ TỬ TẾ -->

            <div class="mb-6 p-4 sm:p-5 bg-gradient-to-r from-amber-950/40 via-slate-900/90 to-indigo-950/40 border-2 border-amber-500/40 rounded-3xl shadow-[0_0_25px_rgba(251,191,36,0.15)] backdrop-blur-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">

                <div class="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/10 to-transparent -translate-x-full animate-[shimmer_3s_infinite]"></div>

                <div class="flex items-center gap-3.5 relative z-10 text-center md:text-left">

                    <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center shadow-[0_0_20px_rgba(251,191,36,0.6)] animate-bounce shrink-0">

                        <i class="fa-solid fa-crown text-xl text-slate-950"></i>

                    </div>

                    <div>

                        <h3 class="text-xs sm:text-sm font-black text-amber-400 uppercase tracking-wider flex items-center justify-center md:justify-start gap-1.5">

                            <span>⭐ VINH DANH ĐẠI SỨ TỬ TẾ TUẦN NÀY</span>

                        </h3>

                        <p class="text-[11px] text-slate-300 mt-0.5">Những gương mặt lan tỏa nhiều thông điệp tích cực nhất cho cộng đồng lớp!</p>

                    </div>

                </div>

                <div id="ambassador-list" class="flex flex-wrap items-center justify-center gap-2 relative z-10">

                    <div class="px-3 py-1.5 bg-slate-950/80 border border-amber-500/30 rounded-xl text-xs text-amber-200 font-bold flex items-center gap-1.5 shadow-md">

                        <span>👑 Đang cập nhật dữ liệu...</span>

                    </div>

                </div>

            </div>

            <!-- 3. DÒNG THỜI GIAN LỜI CHÚC -->

            <div class="bg-slate-900/60 border border-slate-800/90 rounded-3xl p-5 shadow-2xl">

                <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">

                    <h4 class="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">

                        <i class="fa-solid fa-comments text-cyan-400 text-base"></i>

                        <span>DÒNG THỜI GIAN LỜI CHÚC</span>

                    </h4>

                </div>

                <div class="max-h-[650px] overflow-y-auto space-y-3 pr-2 custom-scroll" id="zalo-feed-container"></div>

            </div>

        </div>

        <div id="kindness-modal" class="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4 hidden">

            <div class="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-5 relative shadow-2xl">

                <button onclick="closeKindnessModal()" class="absolute top-4 right-4 text-slate-400 hover:text-white text-sm font-bold">✕</button>

                <div id="kindness-modal-body"></div>

            </div>

        </div>

    `;

    renderZaloFeed();

    updateKindnessAmbassadors();

};

function renderZaloFeed() {

    const feedContainer = document.getElementById('zalo-feed-container');

    if (!feedContainer) return;

    // BƯỚC 1: Lưu lại danh sách các ngày đang mở trước khi render lại

    const openDates = [];

    feedContainer.querySelectorAll('details[open]').forEach(det => {

        const dateSummary = det.querySelector('summary span span');

        if (dateSummary) {

            openDates.push(dateSummary.innerText.trim());

        }

    });

    const isAdmin = typeof checkIsAdmin === 'function' ? checkIsAdmin() : false;

    
const currentAccount = JSON.parse(
    localStorage.getItem("cyberUser") || "null"
);

const currentUserId = currentAccount?.uid || currentAccount?.email?.toLowerCase() || null;
const currentUserName = getCurrentUserName();

    const todayStr = new Date().toISOString().split('T')[0];

    const groupedByDate = {};

kindnessMessages.forEach(msg => {
    const dateStr = String(msg.date || "");
    const monthKey = dateStr.slice(0, 7);

    if (!/^\d{4}-\d{2}$/.test(monthKey)) return;

    if (!groupedByDate[monthKey]) {
        groupedByDate[monthKey] = [];
    }

    groupedByDate[monthKey].push(msg);
});

    let html = '';

    const sortedDates = Object.keys(groupedByDate).sort((a, b) => new Date(b) - new Date(a));

    if (sortedDates.length === 0) {

        html = `<div class="text-center text-xs text-slate-500 py-10">Chưa có lời chúc nào. Hãy gửi thông điệp đầu tiên nhé!</div>`;

    } else {

        sortedDates.forEach(dateStr => {

            const [year, month] = dateStr.split('-');
const formattedDate = `Tháng ${Number(month)}/${year}`;

            const count = groupedByDate[dateStr].length;

            const isToday = (dateStr === todayStr.slice(0, 7));

            // Kiểm tra xem ngày này trước đó có đang mở hay không (hoặc là hôm nay)

            const isOpen = isToday || openDates.some(d => d.includes(formattedDate) || formattedDate.includes(d));

            html += `

                <details class="group bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden transition-all" open>

                    <summary class="px-4 py-3 bg-slate-950/90 border-b border-slate-800/50 cursor-pointer flex items-center justify-between hover:bg-slate-800/40 transition-all select-none">

                        <span class="flex items-center gap-2 text-xs font-bold text-cyan-300">

                            <i class="fa-regular fa-calendar-check text-amber-400"></i>

                            <span>${formattedDate} 

                        </span>

                        <div class="flex items-center gap-3">

                            <span class="text-xs bg-cyan-500/20 text-cyan-200 px-3 py-0.5 rounded-full font-bold">${count} thông điệp</span>

                            <span class="text-xs text-slate-400 group-open:rotate-180 transition-transform">▼</span>

                        </div>

                    </summary>

                    <div class="p-3 space-y-2 bg-slate-900/40">

                        ${groupedByDate[dateStr].map(msg => {
                            
const savedUser = JSON.parse(
    localStorage.getItem("cyberUser") || "null"
);

const isAdmin = typeof window.checkIsAdmin === "function"
    && window.checkIsAdmin();




                            const likeArray = Array.isArray(msg.likes) ? msg.likes : [];

                            const reportArray = Array.isArray(msg.reports) ? msg.reports : [];
                            
const isOwner = Boolean(
    currentUserId &&
    msg.senderId &&
    String(currentUserId) === String(msg.senderId)
);

const canDelete = isAdmin || isOwner;
const canEdit = isOwner;


                            const likeCount = likeArray.length;

                            const reportCount = reportArray.length;

                            const hasLiked = likeArray.includes(currentUserName);

                            const heartBtnStyle = hasLiked 

                                ? "bg-rose-600 text-white shadow-lg shadow-rose-500/40 border-rose-500 scale-105" 

                                : "bg-rose-500/10 text-rose-400/60 border-rose-500/20 opacity-70 hover:opacity-100 hover:bg-rose-500/20";

                            const reportBtnStyle = reportCount > 0

                                ? "bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/40 border-amber-400 scale-105"

                                : "bg-amber-500/10 text-amber-400/60 border-amber-500/20 opacity-70 hover:opacity-100 hover:bg-amber-500/20";

                            return `

                                <div class="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-slate-950/60 border border-slate-800/80 rounded-2xl gap-3">

                                    <div class="flex flex-col gap-1.5 flex-1 min-w-0">

                                        <div class="flex items-center gap-2">

                                            <span class="text-xs text-slate-400 font-mono shrink-0">${msg.date ? escapeHTML(String(msg.date).slice(8, 10) + '/' + String(msg.date).slice(5, 7)) + ' · ' : ''}${escapeHTML(msg.time || '12:00')}</span>

                                            <span class="font-extrabold text-cyan-400 text-xs truncate">

                                                ${escapeHTML(msg.sender)} ➔${escapeHTML(msg.receiver)}

                                            </span>

                                        </div>

                                        <span class="text-slate-200 italic text-xs font-medium leading-relaxed break-words">

                                            "${escapeHTML(msg.content)}"

                                        </span>

${msg.attachmentUrl && msg.attachmentType?.startsWith("image/") ? `
    <div class="mt-2 mb-2">
        <img
            src="${escapeHTML(msg.attachmentUrl)}"
            alt="Ảnh minh họa lời chúc"
            loading="lazy"
            class="max-w-full max-h-64 object-contain rounded-xl border border-slate-700"
        >
    </div>
` : ''}


                                        <span class="text-xs text-teal-300 bg-teal-500/10 px-2.5 py-1 rounded-lg border border-teal-500/20 w-fit font-mono hidden sm:inline-block">

                                            ${escapeHTML(msg.aiComment)}

                                        </span>

                                    </div>

                                    <div style="display: flex; align-items: center; gap: 8px;">

                                        <!-- Nút Thả Tim độc lập -->

                                        <span style="display: inline-flex; align-items: center; border: 1px solid rgba(244,63,94,0.3); background: rgba(244,63,94,0.1); border-radius: 10px; overflow: hidden;" class="transition-all ${heartBtnStyle}">

                                            <button onclick="toggleLikeMessage('${msg.id}')" style="padding: 6px 10px; background: transparent; border: none; cursor: pointer; color: ${hasLiked ? '#ffffff' : '#fb7185'}; font-weight: bold;" class="cursor-pointer">

<i class="fa-solid fa-heart" style="color: #ff3366; font-size: 18px; text-shadow: 0 0 8px #ff3366, 0 0 16px rgba(255,51,102,0.7);"></i>                                               ${likeCount}

                                            </span>

                                        </span>

                                        <!-- Nút Thả Cờ độc lập -->

                                        <span style="display: inline-flex; align-items: center; border: 1px solid rgba(251,191,36,0.3); background: rgba(251,191,36,0.1); border-radius: 10px; overflow: hidden;" class="transition-all ${reportBtnStyle}">

                                            <button onclick="openReportSelectModal('${msg.id}')" style="padding: 6px 10px; background: transparent; border: none; cursor: pointer; color: #fbbf24; font-weight: bold;" class="cursor-pointer">

<i class="fa-solid fa-flag"

   style="color: ${reportCount > 0 ? '#ff334f' : '#ffd633'} !important;

          font-size: 19px;

          filter: drop-shadow(0 0 6px ${reportCount > 0 ? '#ff334f' : '#ffd633'})

                  drop-shadow(0 0 12px ${reportCount > 0 ? '#ff334f' : '#ffd633'});"></i>

                                            </button>

                                            <span onclick="showReportDetailModal('${msg.id}')" style="padding: 6px 10px; cursor: pointer; font-size: 12px; font-weight: bold; color: #fde68a;" class="hover:underline">

                                                ${reportCount}

                                            </span>

                                        </span>

                                       
${canEdit ? `
    <button
        type="button"
        onclick="openEditKindnessModal('${msg.id}')"
        title="Chỉnh sửa bài viết"
        class="px-2.5 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 text-xs cursor-pointer">
        <i class="fa-solid fa-pen"></i>
    </button>
` : ''}

${canDelete ? `
    <div class="relative">
        <button
            type="button"
            onclick="this.nextElementSibling.classList.toggle('hidden')"
            title="Tùy chọn bài viết"
            class="px-2.5 py-1.5 rounded-lg border border-slate-600 bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer">
            <i class="fa-solid fa-ellipsis"></i>
        </button>

        <div class="hidden absolute right-0 top-full mt-1 z-50 bg-slate-800 border border-slate-600 rounded-xl shadow-xl p-1 min-w-24">
            <button
                type="button"
                onclick="handleDeleteMessageByAdmin('${msg.id}')"
                class="w-full text-left px-3 py-2 text-xs text-rose-400 hover:bg-slate-700 rounded-lg cursor-pointer">
                <i class="fa-solid fa-trash-can mr-1"></i> Xóa
            </button>
        </div>
    </div>
` : ''}


                                    </div>

                                </div>

                            `;

                        }).join('')}

                    </div>

                </details>

            `;

        });

    }

    feedContainer.innerHTML = html;

}

window.toggleLikeMessage = function(id) {

    const msg = kindnessMessages.find(m => String(m.id) === String(id));

    if (!msg) return;

    if (!Array.isArray(msg.likes)) msg.likes = [];

    const currentUserName = getCurrentUserName();

    const index = msg.likes.indexOf(currentUserName);

    if (index === -1) {

        msg.likes.push(currentUserName);

    } else {

        msg.likes.splice(index, 1);

    }

    updateMessageInCloudOrLocal(id, { likes: msg.likes });

    renderZaloFeed();

};

window.showLikeListModal = function(id) {

    const msg = kindnessMessages.find(m => String(m.id) === String(id));

    if (!msg) return;

    if (!Array.isArray(msg.likes)) msg.likes = [];

    const modal = document.getElementById('kindness-modal');

    const body = document.getElementById('kindness-modal-body');

    if (!modal || !body) return;

    body.innerHTML = `

        <h3 class="text-sm font-bold text-rose-400 mb-3 flex items-center gap-2">

            <i class="fa-solid fa-heart text-rose-500"></i>

            <span>Danh sách người đã thả tim (${msg.likes.length})</span>

        </h3>

        <p class="text-xs text-slate-400 mb-3 italic">"${escapeHTML(msg.content)}"</p>

        <div class="max-h-48 overflow-y-auto space-y-1.5 custom-scroll">

            ${msg.likes.length > 0 ? msg.likes.map(name => `

                <div class="bg-slate-950 p-2 rounded-xl border border-slate-800 text-xs text-slate-200 flex items-center justify-between">

                    <div class="flex items-center gap-2">

                        <span class="bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-bold px-2 py-0.5 rounded-md">❤️ 1</span>

                        <span class="font-semibold">${escapeHTML(name)}</span>

                    </div>

                </div>

            `).join('') : '<div class="text-xs text-slate-500 italic text-center py-4">Chưa có ai thả tim lời chúc này.</div>'}

        </div>

    `;

    modal.classList.remove('hidden');

};

window.openReportSelectModal = function(id) {

    activeReportMsgId = id;

    const msg = kindnessMessages.find(m => String(m.id) === String(id));

    if (!msg) return;

    const modal = document.getElementById('kindness-modal');

    const body = document.getElementById('kindness-modal-body');

    if (!modal || !body) return;

    body.innerHTML = `

        <h3 class="text-sm font-bold text-amber-400 mb-2 flex items-center gap-2">

            <i class="fa-solid fa-triangle-exclamation"></i>

            <span>Báo Cáo Nội Dung Vi Phạm</span>

        </h3>

        <p class="text-xs text-slate-400 mb-3 italic">"${escapeHTML(msg.content)}"</p>

        <div class="space-y-2 mb-4 text-xs">

            <label class="block font-semibold text-slate-300">Chọn lý do vi phạm:</label>

            <select id="report-reason-select" onchange="toggleCustomReportReason(this.value)" 

                class="w-full bg-slate-950 border border-slate-800 text-slate-200 p-2.5 rounded-xl outline-none focus:border-amber-400">

                <option value="Trù ẻo / Nói xỏ / Ngữ cảnh tiêu cực">☠️ Trù ẻo / Nói xỏ / Ngữ cảnh tiêu cực</option>

                <option value="Bạo lực ngôn từ / Chửi thề">🤬 Bạo lực ngôn từ / Chửi thề</option>

                <option value="Bắt nạt / Xúc phạm cá nhân">🎯 Bắt nạt / Xúc phạm cá nhân</option>

                <option value="Thông tin sai sự thật / Bóc phốt">⚠️ Thông tin sai sự thật / Bóc phốt</option>

                <option value="Spam / Nội dung rác">🔄 Spam / Nội dung rác</option>

                <option value="Lý do khác">✍️ Lý do khác...</option>

            </select>

            <textarea id="report-custom-reason" placeholder="Nhập chi tiết lý do vi phạm của bạn tại đây..." 

                class="w-full bg-slate-950 border border-slate-800 text-slate-200 p-2.5 rounded-xl outline-none focus:border-amber-400 h-20 hidden text-xs"></textarea>

        </div>

        <button onclick="submitReportMessage()" class="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black py-2.5 rounded-xl transition text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg">

            <i class="fa-solid fa-paper-plane"></i>

            <span>Gửi Báo Cáo Tới Ban Quản Trị</span>

        </button>

    `;

    modal.classList.remove('hidden');

};

window.toggleCustomReportReason = function(val) {

    const customInput = document.getElementById('report-custom-reason');

    if (customInput) customInput.classList.toggle('hidden', val !== "Lý do khác");

};

window.submitReportMessage = function() {

    if (!activeReportMsgId) return;

    const msg = kindnessMessages.find(m => String(m.id) === String(activeReportMsgId));

    if (!msg) return;

    const select = document.getElementById('report-reason-select');

    const customText = document.getElementById('report-custom-reason');

    let finalReason = select ? select.value : "Vi phạm quy tắc";

    if (finalReason === "Lý do khác" && customText && customText.value.trim()) {

        finalReason = customText.value.trim();

    }

    if (!Array.isArray(msg.reports)) msg.reports = [];

    const reporterName = getCurrentUserName();

    msg.reports.push({ reporter: reporterName, reason: finalReason });

    updateMessageInCloudOrLocal(activeReportMsgId, { reports: msg.reports });

    closeKindnessModal();

    renderZaloFeed();

    showKindnessStatus("🚩 Báo cáo đã được ghi nhận và gửi tới Thầy Cô / Admin!", "text-amber-300");

};

window.showReportDetailModal = function(id) {

    const msg = kindnessMessages.find(m => String(m.id) === String(id));

    if (!msg) return;

    if (!Array.isArray(msg.reports)) msg.reports = [];

    const isAdmin = typeof checkIsAdmin === 'function' ? checkIsAdmin() : false;

    const modal = document.getElementById('kindness-modal');

    const body = document.getElementById('kindness-modal-body');

    if (!modal || !body) return;

    if (isAdmin) {

        body.innerHTML = `

            <h3 class="text-sm font-bold text-amber-400 mb-3 flex items-center gap-2">

                <i class="fa-solid fa-shield-halved text-amber-500"></i>

                <span>Chi tiết báo cáo [ADMIN REVIEW] (${msg.reports.length})</span>

            </h3>

            <p class="text-xs text-slate-400 mb-3 italic">"${escapeHTML(msg.content)}"</p>

            <div class="max-h-48 overflow-y-auto space-y-2 custom-scroll">

                ${msg.reports.length > 0 ? msg.reports.map(r => `

                    <div class="bg-slate-950 p-2.5 rounded-xl border border-amber-500/30 text-xs text-slate-200 space-y-1">

                        <div class="flex items-center justify-between text-amber-300 font-bold">

                            <span>👤 ${escapeHTML(r.reporter)}</span>

                        </div>

                        <div class="text-slate-300 italic">"Lý do: ${escapeHTML(r.reason)}"</div>

                    </div>

                `).join('') : '<div class="text-xs text-slate-500 italic text-center py-4">Chưa có lượt báo cáo nào.</div>'}

            </div>

            <button onclick="handleDeleteMessageByAdmin('${msg.id}'); closeKindnessModal();" class="w-full mt-3 bg-rose-600 hover:bg-rose-500 text-white font-bold py-2 rounded-xl transition text-xs cursor-pointer">

                🗑️ Xoá Ngay Bài Viết Vi Phạm Này

            </button>

        `;

    } else {

        body.innerHTML = `

            <h3 class="text-sm font-bold text-amber-400 mb-2 flex items-center gap-2">

                <i class="fa-solid fa-flag text-amber-500"></i>

                <span>Thông tin kiểm duyệt</span>

            </h3>

            <p class="text-xs text-slate-400 mb-3 italic">"${escapeHTML(msg.content)}"</p>

            <div class="bg-slate-950 p-4 rounded-2xl border border-amber-500/30 text-xs text-slate-200 text-center space-y-2">

                <p class="text-sm font-black text-amber-300">

                    🚩 Thông điệp này hiện có ${msg.reports.length} lượt báo cáo

                </p>

                <p class="text-[11px] text-slate-400">

                    Danh tính người báo cáo được hệ thống bảo mật hoàn toàn.

                </p>

            </div>

        `;

    }

    modal.classList.remove('hidden');

};

window.showReportListModal = function() {

    const modal = document.getElementById('kindness-modal');

    const body = document.getElementById('kindness-modal-body');

    if (!modal || !body) return;

    const reportedMsgs = kindnessMessages.filter(m => Array.isArray(m.reports) && m.reports.length > 0);

    if (reportedMsgs.length === 0) {

        body.innerHTML = `<div class="text-center text-xs text-emerald-400 py-6">🎉 Hiện tại không có lời chúc nào bị báo cáo!</div>`;

    } else {

        body.innerHTML = `

            <h3 class="text-sm font-bold text-amber-400 mb-3 flex items-center gap-2">

                <i class="fa-solid fa-triangle-exclamation"></i>

                <span>Danh sách nội dung bị học sinh báo cáo (${reportedMsgs.length})</span>

            </h3>

            <div class="max-h-64 overflow-y-auto space-y-3 custom-scroll">

                ${reportedMsgs.map(m => `

                    <div class="bg-slate-950 p-3 rounded-2xl border border-rose-500/30 text-xs space-y-1.5">

                        <div class="font-bold text-cyan-400">${escapeHTML(m.sender)} ➔ ${escapeHTML(m.receiver)}</div>

                        <div class="text-slate-200 italic">"${escapeHTML(m.content)}"</div>

                        <div class="text-[11px] text-amber-300 bg-amber-500/10 p-2 rounded-xl border border-amber-500/20">

                            <strong>Lý do báo cáo (${m.reports.length} lượt):</strong>

                            ${m.reports.map(r => `<div>• ${escapeHTML(r.reporter)}: ${escapeHTML(r.reason)}</div>`).join('')}

                        </div>

                        <button onclick="handleDeleteMessageByAdmin('${m.id}'); closeKindnessModal();" class="w-full mt-1 bg-rose-600 hover:bg-rose-500 text-white font-bold py-1.5 rounded-xl transition text-xs cursor-pointer">

                            🗑️ Xoá Ngay Lời Chúc Này

                        </button>

                    </div>

                `).join('')}

            </div>

        `;

    }

    modal.classList.remove('hidden');

};

function countTotalReports() {

    return kindnessMessages.reduce((total, m) => total + (Array.isArray(m.reports) ? m.reports.length : 0), 0);

}

function closeKindnessModal() {

    const modal = document.getElementById('kindness-modal');

    if (modal) modal.classList.add('hidden');

}


window.handleDeleteMessageByAdmin = async function(id) {
    const isAdmin = typeof window.checkIsAdmin === "function"
        && window.checkIsAdmin();

    const savedUser = JSON.parse(
        localStorage.getItem("cyberUser") || "null"
    );

    const currentUid = savedUser?.uid;

    const message = kindnessMessages.find(
        msg => String(msg.id) === String(id)
    );

    if (!message) {
        alert("Không tìm thấy bài viết!");
        return;
    }

    const isOwner = Boolean(
        currentUid &&
        message.senderId &&
        String(currentUid) === String(message.senderId)
    );

    if (!isAdmin && !isOwner) {
        alert("Bạn không có quyền xóa bài viết này!");
        return;
    }

    if (!confirm("Bạn có chắc chắn muốn xóa bài viết này?")) {
        return;
    }

    await deleteMessageFromCloudOrLocal(id);
};


window.openEditKindnessModal = function(id) {
    const msg = kindnessMessages.find(
        m => String(m.id) === String(id)
    );

    if (!msg) {
        alert("Không tìm thấy bài viết!");
        return;
    }

    const currentUid = firebase.auth().currentUser?.uid;

    if (!currentUid || String(msg.senderId) !== String(currentUid)) {
        alert("Bạn chỉ được chỉnh sửa bài viết của mình!");
        return;
    }

    const modal = document.getElementById("kindness-modal");
    const body = document.getElementById("kindness-modal-body");

    if (!modal || !body) return;

    body.innerHTML = `
        <h3 class="text-base font-bold text-cyan-300 mb-4">
            ✏️ Chỉnh sửa lời chúc
        </h3>

        <label class="block text-xs text-slate-300 mb-2">
            Người nhận
        </label>

        <input
            id="edit-kindness-receiver"
            type="text"
            value="${escapeHTML(msg.receiver)}"
            class="w-full bg-slate-950 border border-slate-700 text-white p-3 rounded-xl mb-3 text-sm"
        >

        <label class="block text-xs text-slate-300 mb-2">
            Nội dung lời chúc
        </label>

        <textarea
            id="edit-kindness-content"
            rows="5"
            class="w-full bg-slate-950 border border-slate-700 text-white p-3 rounded-xl text-sm resize-none"
        >${escapeHTML(msg.content)}</textarea>

        <p class="text-xs text-amber-300 mt-2">
            🛡️ Nội dung chỉnh sửa sẽ được kiểm duyệt lại.
        </p>

        <div style="display:grid !important; grid-template-columns:1fr 1fr !important; gap:12px; margin-top:16px; width:100% !important;">

    <button
        type="button"
        onclick="closeKindnessModal()"
        style="display:block !important; width:100% !important; min-width:0 !important; height:44px !important; padding:0 12px !important; background:#334155; color:white; border-radius:12px; font-size:14px; font-weight:bold; white-space:nowrap !important; cursor:pointer;">
        Hủy
    </button>

    <button
        type="button"
        id="btn-save-kindness-edit"
        style="display:block !important; width:100% !important; min-width:0 !important; height:44px !important; padding:0 12px !important; background:#0891b2; color:white; border-radius:12px; font-size:14px; font-weight:bold; white-space:nowrap !important; cursor:pointer;">
        💾 Lưu chỉnh sửa
    </button>

</div>
    `;

    document.getElementById("btn-save-kindness-edit").onclick =
        () => saveEditedKindnessMessage(id);

    modal.classList.remove("hidden");
};


window.saveEditedKindnessMessage = async function(id) {
    const msg = kindnessMessages.find(
        m => String(m.id) === String(id)
    );

    if (!msg) return;

    const currentUid = firebase.auth().currentUser?.uid;

    if (!currentUid || String(msg.senderId) !== String(currentUid)) {
        alert("Bạn không có quyền chỉnh sửa bài viết này!");
        return;
    }

    const content = document
        .getElementById("edit-kindness-content")
        ?.value.trim();

    const receiver = document
        .getElementById("edit-kindness-receiver")
        ?.value.trim() || "Tất cả bạn bè";

    if (!content || content.length < 6) {
        alert("Lời chúc phải có ít nhất 6 ký tự!");
        return;
    }

    if (typeof window.checkSchoolContent !== "function") {
        alert("Bộ lọc nội dung chưa được tải!");
        return;
    }

    const moderation = window.checkSchoolContent(
        content, "kindness"
    );

    if (moderation.status !== "approved") {
        alert(moderation.message || "Nội dung chưa phù hợp!");
        return;
    }

    if (!window.db) {
        alert("Firebase chưa kết nối!");
        return;
    }

    const saveBtn = document.getElementById(
        "btn-save-kindness-edit"
    );

    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Đang lưu...";
    }

    try {
        await window.db
            .collection("kindness_messages")
            .doc(String(id))
            .update({
                content: content,
                receiver: receiver,
                editedAt: Date.now()
            });

        closeKindnessModal();

        showKindnessStatus(
            "✅ Đã chỉnh sửa lời chúc thành công!",
            "text-emerald-400"
        );

    } catch (error) {
        console.error("Lỗi chỉnh sửa lời chúc:", error);

        alert(
            "Không lưu được chỉnh sửa. Hãy kiểm tra quyền Firestore!"
        );
    } finally {
        if (saveBtn && saveBtn.isConnected) {
            saveBtn.disabled = false;
            saveBtn.textContent = "💾 Lưu chỉnh sửa";
        }
    }
};

// Xem trước ảnh được chọn; giữ nguyên ảnh trong input để hàm gửi sử dụng.
window.handleKindnessFileSelect = function(event) {
    const file = event?.target?.files?.[0];
    const preview = document.getElementById('kindness-file-preview');
    const thumb = document.getElementById('kindness-img-thumb');
    const name = document.getElementById('kindness-filename');
    if (!file) { window.removeKindnessFile(); return; }
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024 || file.size === 0) {
        window.removeKindnessFile();
        showKindnessStatus('⚠️ Chỉ chọn ảnh JPG, PNG hoặc WebP có dung lượng tối đa 5 MB.', 'text-rose-400');
        return;
    }
    if (name) name.textContent = file.name;
    if (preview) { preview.classList.remove('hidden'); preview.classList.add('flex'); }
    if (thumb) {
        thumb.classList.add('hidden');
        const reader = new FileReader();
        reader.onload = () => {
            if (document.getElementById('kindness-file-input')?.files?.[0] !== file) return;
            thumb.src = reader.result;
            thumb.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
};

window.removeKindnessFile = function() {
    const input = document.getElementById('kindness-file-input');
    const preview = document.getElementById('kindness-file-preview');
    const thumb = document.getElementById('kindness-img-thumb');
    const name = document.getElementById('kindness-filename');
    if (input) input.value = '';
    if (preview) { preview.classList.add('hidden'); preview.classList.remove('flex'); }
    if (thumb) { thumb.removeAttribute('src'); thumb.classList.add('hidden'); }
    if (name) name.textContent = '';
};

window.handleSendKindnessMessage = async function() {

    const input = document.getElementById('kindness-input');

    const receiverInput = document.getElementById('kindness-receiver');

    const hashtagSelect = document.getElementById('kindness-hashtag');

    if (!input || !input.value.trim()) {

        showKindnessStatus("⚠️ Vui lòng nhập nội dung lời chúc trước khi gửi nhé!", "text-amber-400");

        return;

    }

    const content = input.value.trim();

    const receiver = receiverInput && receiverInput.value.trim() ? receiverInput.value.trim() : "Tất cả bạn bè";

    const hashtag = hashtagSelect ? hashtagSelect.value : "#LanTỏa";

    if (content.length < 6) {

        showKindnessStatus("⚠️ Lời chúc quá ngắn! Hãy nhập từ 6 ký tự trở lên.", "text-amber-400");

        return;

    }

// KIỂM DUYỆT BẰNG QUY TẮC ĐÃ XÂY DỰNG - KHÔNG GỌI GROQ
    if (typeof window.checkSchoolContent !== "function") {
        showKindnessStatus("⚠️ Bộ lọc contentRules.js chưa được tải.", "text-amber-400");
        return;
    }
    const moderation = window.checkSchoolContent(content, "kindness");
    if (moderation.status !== "approved") {
        showKindnessStatus(moderation.message, "text-amber-400");
        return;
    }
    const aiReview = "💖 Nội dung đã qua bộ lọc tự động cơ bản.";

    const today = new Date();

    const dateStr = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
].join('-');

    const timeStr = today.toTimeString().substring(0, 5);

const savedAccount = JSON.parse(
    localStorage.getItem("cyberUser") || "null"
);

const senderId = firebase.auth().currentUser?.uid || null;


let attachmentUrl = "";
let attachmentName = "";
let attachmentType = "";

const file = document.getElementById("kindness-file-input")?.files?.[0];

if (file) {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
        showKindnessStatus("Ảnh không hợp lệ hoặc vượt quá 5 MB.", "text-rose-400");
        return;
    }

    try {
        const img = await new Promise((resolve, reject) => {
            const image = new Image();
            const url = URL.createObjectURL(file);

            image.onload = () => {
                URL.revokeObjectURL(url);
                resolve(image);
            };
            image.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error("Không đọc được ảnh"));
            };
            image.src = url;
        });

        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 1280 / Math.max(img.width, img.height));

        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

        for (const quality of [0.8, 0.6, 0.4, 0.25]) {
            attachmentUrl = canvas.toDataURL("image/jpeg", quality);
            if (attachmentUrl.length < 500000) break;
        }

        if (attachmentUrl.length >= 500000) {
            throw new Error("Ảnh vẫn quá lớn sau khi nén");
        }

        attachmentName = file.name;
        attachmentType = "image/jpeg";

    } catch (error) {
        console.error("Lỗi xử lý ảnh:", error);
        showKindnessStatus("Không xử lý được ảnh.", "text-rose-400");
        return;
    }
}

    const newMessage = {

       
sender: getCurrentUserName(),
senderId: senderId,
receiver: receiver,


        content: content,
        attachmentUrl: attachmentUrl,
attachmentName: attachmentName,
attachmentType: attachmentType,

aiComment: aiReview,

        likes: [],

        reports: [],

        hashtag: hashtag,

        date: dateStr,

        time: timeStr,

        createdAt: Date.now()

    };

    // ĐẨY BÀI NÀY LÊN CLOUD FIRESTORE

    try {
        await saveMessageToCloudOrLocal(newMessage);
    } catch (error) {
        console.error("Lỗi lưu lời chúc:", error);
        showKindnessStatus("❌ Không lưu được lời chúc, không cộng CCS.", "text-rose-400");
        return;
    }

/// --- Bổ sung cập nhật giao diện ngay lập tức ---

setTimeout(() => {

    if (typeof renderZaloFeed === "function") {

        renderZaloFeed();

    }

    requestAnimationFrame(() => {

        const feed = document.getElementById("zalo-feed-container");

        if (!feed) return;

        // Mở các nhóm lời chúc để hiện nội dung

        feed.querySelectorAll("details").forEach(group => {

            group.open = true;

        });

        // Cuộn lên đầu danh sách để xem bài mới

        feed.scrollTop = 0;

    });

}, 500);

    if (typeof addScore === 'function') addScore(1);

    input.value = '';

    if (receiverInput) receiverInput.value = '';

    window.removeKindnessFile();

};

function showKindnessStatus(msg, textClass) {
    const statusDiv = document.getElementById('kindness-status');
    if (!statusDiv) return;

    statusDiv.className = `mt-1 font-bold ${textClass}`;
    statusDiv.classList.remove('hidden');

    statusDiv.replaceChildren();

    const message = document.createElement('span');
    message.textContent = msg;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.title = 'Đóng thông báo';
    closeBtn.setAttribute('aria-label', 'Đóng thông báo');
    closeBtn.style.cssText =
        'margin-left:12px;padding:2px 9px;border-radius:8px;' +
        'background:#be123c;color:white;cursor:pointer;font-size:16px;';

    closeBtn.onclick = function () {
       statusDiv.style.display = 'none';
    };

    statusDiv.style.display = 'flex';
    statusDiv.style.alignItems = 'center';
    statusDiv.style.justifyContent = 'flex-start';
    statusDiv.style.gap = '12px';

    statusDiv.append(message, closeBtn);
}

function formatDateDisplay(dateString) {

    const [year, month, day] = dateString.split('-');

    return `Ngày ${day}/${month}/${year}`;

}

function escapeHTML(value) {
    return String(value || '')
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// LẮNG NGHE ĐỒNG BỘ NẾU CHẠY OFFLINE

window.addEventListener('storage', function(e) {

    if (e.key === 'kindness_sync_trigger' || e.key === 'kindness_messages_data') {

        if (!window.db) {

            loadFromLocalStorage();

        }

    }

});

document.addEventListener("DOMContentLoaded", () => {

    setTimeout(() => {

        initKindnessRealtimeListener();

        if (typeof window.renderKindnessModule === 'function') {

            window.renderKindnessModule();

        }

    }, 300);

});

// HÀM TỰ ĐỘNG THỐNG KÊ VÀ HIỂN THỊ TOP ĐẠI SỨ TỬ TẾ

function updateKindnessAmbassadors() {

    const ambassadorContainer = document.getElementById('ambassador-list');

    if (!ambassadorContainer) return;

    if (!Array.isArray(kindnessMessages) || kindnessMessages.length === 0) {

        ambassadorContainer.innerHTML = `

            <span class="text-xs text-slate-400 italic">Chưa có dữ liệu thông điệp. Hãy là người đầu tiên gửi lời chúc!</span>

        `;

        return;

    }

    // Thống kê số lượng tin nhắn theo tên người gửi

    let senderCounts = {};

    kindnessMessages.forEach(msg => {

        let name = msg.sender || "Khách";

        senderCounts[name] = (senderCounts[name] || 0) + 1;

    });

    // Sắp xếp lấy top 3 người gửi nhiều nhất

    let sortedAmbassadors = Object.keys(senderCounts).map(name => {

        return { name: name, count: senderCounts[name] };

    }).sort((a, b) => b.count - a.count).slice(0, 5);

    let html = '';

    const medals = ['🥇', '🥈', '🥉'];

    sortedAmbassadors.forEach((amb, index) => {

        let medalIcon = medals[index] || '⭐';

        html += `

            <div class="px-3 py-1.5 bg-slate-950/90 border border-amber-500/40 rounded-xl text-xs text-amber-300 font-extrabold flex items-center gap-2 shadow-lg hover:scale-105 transition-all">

                <span>${medalIcon}</span>

                <span>${escapeHTML(amb.name)}</span>

                <span class="bg-amber-500/20 text-amber-200 px-2 py-0.5 rounded-lg text-[10px] font-mono">${amb.count} tin</span>

            </div>

        `;

    });

    ambassadorContainer.innerHTML = html;

}

// ĐOẠN CODE LẮNG NGHE SỰ KIỆN ĐỂ TỰ ĐỘNG ĐỔI TIÊU ĐỀ BANNER THEO CHỦ ĐỀ CHỌN

document.addEventListener("change", function(e) {

    if (e.target && e.target.id === "kindness-hashtag") {

        const bannerTitle = document.getElementById("banner-title");

        if (!bannerTitle) return;

        const val = e.target.value;

        if (val === "#TriÂnThầyCô") {

            bannerTitle.innerText = "✨ Chủ đề: Gửi lời tri ân sâu sắc tới thầy cô giáo!";

        } else if (val === "#ChúcThiTốt12") {

            bannerTitle.innerText = "🚀 Chủ đề: Chúc các anh chị khối 12 tự tin vượt cấp, thi đâu thắng đó!";

        } else if (val === "#KhaiGiảng") {

            bannerTitle.innerText = "🎉 Chào năm học mới rực rỡ và nhiều thắng lợi mới!";

        } else if (val === "#20Tháng11") {

            bannerTitle.innerText = "🌸 Kỷ niệm Ngày Nhà Giáo Việt Nam 20/11!";

        } else if (val === "#ChúcMừngNămMới") {

            bannerTitle.innerText = "🧧 Chúc mừng năm mới an khang thịnh vượng, vạn sự như ý!";

        } else {

            bannerTitle.innerText = "💖 Lan tỏa năng lượng tích cực và những lời chúc tốt đẹp nhất!";

        }

    }

});

// --- SCRIPT TỰ ĐỘNG KHÓA CỨNG NÚT TIM / CỜ CHỐNG BUNG TRÀN ---

document.addEventListener("click", function(e) {

    if (e.target.closest('#zalo-feed-container button') || e.target.closest('#zalo-feed-container span')) {

        setTimeout(() => {

            document.querySelectorAll('#zalo-feed-container .inline-flex, #zalo-feed-container div[class\*="flex items-center gap-2"]').forEach(el => {

                el.style.display = "inline-flex";

                el.style.width = "auto";

                el.style.maxWidth = "fit-content";

                el.style.transform = "none";

            });

        }, 10);

    }

});

// Chạy quét ngay khi render để cố định từ đầu

setInterval(() => {

    document.querySelectorAll('#zalo-feed-container button').forEach(btn => {

        if (btn.innerHTML.includes('heart') || btn.innerHTML.includes('flag')) {

            const parent = btn.parentElement;

            if (parent) {

                parent.style.display = "inline-flex";

                parent.style.width = "auto";

            }

        }

    });

}, 500);

/*
 * ClassCyberPulse - Bộ lọc nội dung học đường
 * Miễn phí, không sử dụng API AI.
 * Đây là bộ lọc quy tắc, không phải AI hiểu ngữ nghĩa.
 */
(function () {
    'use strict';

    const normalize = value =>
        String(value || '')
            .normalize('NFC')
            .toLowerCase()
            .replace(/\s+/g, ' ')
            .trim();

    const blocked = [
        /(?:^|[^\p{L}])(?:đm|vkl|vcl)(?=$|[^\p{L}])/u,
        /óc chó|cút đi|đồ ngu|đồ chó|không ai ưa bạn/u,
        /thi trượt hết/u,
        /(?:chúc|mong|ước).{0,40}(?:bị bắn|bị đánh|bị giết|bị tai nạn|gặp nạn|thi trượt|bạn chết)/u,
        /(?:tao|tớ|mình).{0,30}(?:sẽ đánh|sẽ giết|đập chết|xử mày)/u,
        /(?:đánh chết|giết chết|đập chết) (?:mày|bạn|nó)/u
    ];

    const sensitive = [
        /không muốn sống nữa|muốn tự tử|muốn chết|tự làm hại bản thân/u,
        /(?:tao|tôi).{0,30}(?:trả thù|giết người)/u
    ];

    function isMeaninglessText(text) {
        const words = text.split(/\s+/).filter(Boolean);
        const counts = {};

        for (const word of words) {
            const clean = word.replace(/[^\p{L}\p{N}]/gu, '');

            if (!clean) continue;

            counts[clean] = (counts[clean] || 0) + 1;

            // Một từ lặp lại quá nhiều
            if (counts[clean] >= 6) return true;
        }

        // Lặp chuỗi: hehehehehe, hahaha...
        if (/(.{2,4})\1{5,}/u.test(text)) return true;

        // Quá ít từ khác nhau trong một bài dài
        const cleanWords = words
            .map(w => w.replace(/[^\p{L}\p{N}]/gu, ''))
            .filter(Boolean);

        if (cleanWords.length >= 12) {
            const unique = new Set(cleanWords);

            if (unique.size / cleanWords.length < 0.35) {
                return true;
            }
        }

        // Một chuỗi chữ hoặc số quá dài, bất thường
        if (/[a-z0-9]{35,}/i.test(text)) return true;

        return false;
    }

    function hasEthicsMeaning(text) {
        const positivePatterns = [
            /giúp đỡ|giúp bạn|giúp người|giúp mẹ|giúp bố|giúp cha|giúp ông|giúp bà/u,
            /chia sẻ|quan tâm|động viên|an ủi|khích lệ/u,
            /xin lỗi|cảm ơn|biết ơn|tha thứ|tôn trọng/u,
            /nhường ghế|nhường đường|nhặt rác|bảo vệ môi trường/u,
            /việc tốt|hành động đẹp|tử tế|lòng tốt|trung thực/u,
            /sửa sai|nhận lỗi|rút kinh nghiệm|bài học/u,
            /ứng xử|văn minh|lịch sự|trách nhiệm|đạo đức/u,
            /bảo vệ bạn|không bắt nạt|chống bắt nạt/u,
            /an toàn mạng|mạng xã hội|không gian mạng|thông tin cá nhân/u,
            /kiểm chứng thông tin|tin giả|bảo mật|quyền riêng tư/u,
            /tích cực|yêu thương|đoàn kết|hợp tác/u,
            /tôi đã|em đã|mình đã|hôm nay tôi|hôm nay em/u,
            /tôi nhận ra|em nhận ra|mình nhận ra/u,
           /tôi học được|em học được|mình học được/u,
            /dành chút tiền|cho ông ấy|cho bà ấy|cho người nghèo|giúp người khó khăn|ủng hộ|quyên góp|làm từ thiện|chia phần ăn|tặng quà|biếu quà/u,
        ];

        return positivePatterns.some(re => re.test(text));
    }

    // Nhận diện lời chúc và thông điệp tích cực ở mục Tử Tế
function hasKindnessMeaning(text) {
    const kindnessPatterns = [
        /chúc|mừng|mong|hy vọng|ước/u,
        /cảm ơn|biết ơn|xin lỗi/u,
        /động viên|an ủi|khích lệ|cố lên/u,
        /vui vẻ|hạnh phúc|bình an|may mắn/u,
        /mạnh khỏe|sức khỏe|thành công|học tốt/u,
        /yêu thương|quan tâm|chia sẻ|tử tế/u,
        /sinh nhật|năm mới|thi tốt|đạt kết quả tốt/u,
        /luôn vui|mọi điều tốt đẹp|niềm vui/u
    ];

    return kindnessPatterns.some(re => re.test(text));
}
    function hasSuspiciousContent(text) {
        // Không cho đăng liên kết
        if (/https?:\/\/|www\./i.test(text)) return true;

        // Phát hiện nội dung chủ yếu là số
        const letters = (text.match(/\p{L}/gu) || []).length;
        const digits = (text.match(/\p{N}/gu) || []).length;

        if (digits > 20 && digits > letters) return true;

        // Nội dung không có đủ từ để tạo thành câu
        const words = text.split(/\s+/).filter(Boolean);

        if (words.length < 8) return true;

        return false;
    }

    window.checkSchoolContent = function (content, type) {
        const text = normalize(content);

        const min = type === 'ethics' ? 50 : 6;
        const max = type === 'ethics' ? 3000 : 2000;

        if (text.length < min || text.length > max) {
            return {
                status: 'rejected',
                message: `⚠️ Nội dung cần từ ${min} đến ${max} ký tự.`
            };
        }

        // Nội dung cần được xem xét, không tự động kết luận
        if (sensitive.some(re => re.test(text))) {
            return {
                status: 'review',
                message: '💙 Nội dung cần được xem xét thêm. Nếu đang gặp khó khăn, bạn có thể chia sẻ với người lớn đáng tin cậy.'
            };
        }

        // Từ ngữ xúc phạm, đe dọa
        if (blocked.some(re => re.test(text))) {
            return {
                status: 'rejected',
                message: '❌ Nội dung có dấu hiệu xúc phạm, đe dọa hoặc không phù hợp môi trường học đường.'
            };
        }

        // Quy tắc chung
        if (/(.)\1{7,}/u.test(text) ||
            /https?:\/\/|www\./i.test(text)) {
            return {
                status: 'rejected',
                message: '❌ Vui lòng không gửi nội dung lặp ký tự quá nhiều hoặc liên kết.'
            };
        }

        // Chỉ kiểm tra chuyên sâu cho mục Đạo Đức
        if (type === 'ethics') {
            if (isMeaninglessText(text)) {
                return {
                    status: 'rejected',
                    message: '❌ Nội dung có dấu hiệu lặp từ hoặc ký tự vô nghĩa. Hãy viết một câu chuyện rõ ràng.'
                };
            }

            if (hasSuspiciousContent(text)) {
                return {
                    status: 'rejected',
                    message: '❌ Nội dung chưa rõ ràng hoặc chứa chuỗi ký tự bất thường. Vui lòng viết lại.'
                };
            }

            if (!hasEthicsMeaning(text)) {
                return {
                    status: 'review',
                    message: '📝 Chưa nhận diện rõ hành động tích cực hoặc bài học đạo đức. Hãy bổ sung việc đã làm, cách ứng xử hoặc điều bạn học được.'
                };
            }
        }
// Kiểm tra riêng cho mục Tử Tế
if (type === 'kindness') {
    if (isMeaninglessText(text)) {
        return {
            status: 'rejected',
            message: '❌ Nội dung có dấu hiệu lặp từ hoặc ký tự vô nghĩa.'
        };
    }

    if (!hasKindnessMeaning(text)) {
        return {
            status: 'review',
            message: '📝 Chưa nhận diện được lời chúc hoặc thông điệp tích cực. Vui lòng viết rõ hơn.'
        };
    }
}
        return {
            status: 'approved',
            message: '✅ Đã qua kiểm tra nội dung tự động.'
        };
    };
})();

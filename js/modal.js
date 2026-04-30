document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;
    const html = document.querySelector("html")
    const overlay = document.querySelector(".overlay");
    const openButtons = document.querySelectorAll(".btn");
    const closeButtons = document.querySelectorAll(".close, .overlay");

    /* =========================
       Typing Effect（新方式）
    ========================= */

    const CHAR_MS = 120;

    function animateTyping(el) {
        const text = el.dataset.text;
        if (!text) return;

        // 初期化
        el.innerHTML =
            text.split("").map(c => `<span class="char">${c}</span>`).join("")
            + `<span class="cursor-bar on"></span>`;

        const chars = el.querySelectorAll(".char");
        const cursor = el.querySelector(".cursor-bar");

        let i = 0;

        function tick() {
            if (i < chars.length) {
                chars[i].classList.add("visible");
                i++;
                setTimeout(tick, CHAR_MS);
            } else {
                cursor.classList.remove("on");
                cursor.classList.add("blink");
            }
        }

        tick();
    }

    function startTypingInModal(modal) {
        const elements = modal.querySelectorAll(".typing[data-text]");
        elements.forEach(el => animateTyping(el));
    }

    /* =========================
       Modal Open
    ========================= */

    openButtons.forEach(btn => {
        btn.addEventListener("click", e => {
            e.preventDefault();

            const modal = document.querySelector(btn.dataset.target);
            if (!modal) return;

            overlay.classList.add("is-active");
            modal.classList.add("is-active");
            body.classList.add("is-active");
            btn.classList.add("is-active");
            html.classList.add("is-active");

            // モーダル表示後にタイピング開始
            requestAnimationFrame(() => {
                setTimeout(() => {
                    startTypingInModal(modal);
                }, 300); // ← CSS transition時間と合わせる
            });
        });
    });

    /* =========================
       Modal Close
    ========================= */

    closeButtons.forEach(el => {
        el.addEventListener("click", () => {
            overlay.classList.remove("is-active");
            body.classList.remove("is-active");
            html.classList.remove("is-active");

            document.querySelectorAll(".modal").forEach(m => {
                m.classList.remove("is-active");
            });

            document.querySelectorAll(".btn").forEach(b => {
                b.classList.remove("is-active");
            });
        });
    });

    /* =========================
       お問い合わせフォーム
       送信 → 完了画面切り替え / 閉じる → リセット
    ========================= */

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const modal = document.querySelector('.contact-modal');
            const formWrap = modal.querySelector('.contact-form-wrap');
            const complete = modal.querySelector('.contact-complete');

            // 完了画面に切り替え
            formWrap.style.display = 'none';
            complete.style.display = 'block';

            // モーダルを先頭にスクロール
            modal.scrollTop = 0;
        });
    }

    // 完了画面の「閉じる」ボタン：フォームをリセットして戻す
    document.addEventListener('click', function (e) {
        if (e.target.classList.contains('contact-complete__close')) {
            const modal = document.querySelector('.contact-modal');
            const formWrap = modal.querySelector('.contact-form-wrap');
            const complete = modal.querySelector('.contact-complete');
            const form = modal.querySelector('#contactForm');

            complete.style.display = 'none';
            formWrap.style.display = 'block';
            if (form) form.reset();

            // モーダルを閉じる
            overlay.classList.remove('is-active');
            body.classList.remove('is-active');
            modal.classList.remove('is-active');
            document.querySelectorAll('.btn').forEach(b => b.classList.remove('is-active'));
        }
    });
});
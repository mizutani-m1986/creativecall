// 左パネルは1100px以上で表示
function handlePanels() {
    const lp = document.querySelector('.left-panel');
    if (!lp) return;
    lp.style.display = window.innerWidth >= 1001 ? 'flex' : 'none';
}
handlePanels();
window.addEventListener('resize', handlePanels);

function openNav() {
    document.getElementById('navOverlay').classList.add('is-open');
    document.body.style.overflow = 'hidden';
}

function closeNav() {
    document.getElementById('navOverlay').classList.remove('is-open');
    document.body.style.overflow = '';
}

// セクションのフェードアニメーション
const fadeImages = document.querySelectorAll('.sectiontitle_img, .carrer_img, .slide-left, .slide-right, .work-slide-left, .work-slide-right');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
        }
    });
}, { threshold: 0.1});

fadeImages.forEach(img => observer.observe(img));

// ========================================
// 汎用タイピングアニメーション
// ========================================
const CHAR_MS = 120;

function animateTypingMain(el) {
    const text = el.dataset.text;
    el.innerHTML = text.split('').map(c =>
        `<span class="char">${c}</span>`
    ).join('') + `<span class="cursor-bar on"></span>`;

    const chars = el.querySelectorAll('.char');
    const cursor = el.querySelector('.cursor-bar');

    return new Promise(resolve => {
        let i = 0;
        (function tick() {
            if (i < chars.length) {
                chars[i++].classList.add('visible');
                setTimeout(tick, CHAR_MS);
            } else {
                cursor.classList.remove('on');
                cursor.classList.add('blink');
                resolve();
            }
        })();
    });
}

function animateTypingSub(outerEl) {
    const text = outerEl.dataset.text;
    const bg = outerEl.querySelector('.typing-sub-bg');
    const inner = outerEl.querySelector('.typing-sub-inner');

    inner.innerHTML = text.split('').map(c =>
        `<span class="char">${c}</span>`
    ).join('') + `<span class="cursor-bar on"></span>`;

    const chars = inner.querySelectorAll('.char');
    const cursor = inner.querySelector('.cursor-bar');

    // 全幅計測
    bg.style.width = 'auto';
    bg.style.borderRight = '1px solid #111';
    const fullW = bg.scrollWidth;
    bg.style.width = '0';
    bg.style.borderRight = 'none';

    const padL = 14;

    return new Promise(resolve => {
        let i = 0;
        (function tick() {
            if (i < chars.length) {
                chars[i].classList.add('visible');
                let w = padL * 2;
                for (let k = 0; k <= i; k++) w += chars[k].offsetWidth;
                w += (i + 1) * 2;
                bg.style.width = Math.min(w, fullW) + 'px';
                i++;
                setTimeout(tick, CHAR_MS);
            } else {
                bg.style.transition = 'width 0.12s ease';
                bg.style.width = fullW + 'px';
                setTimeout(() => {
                    bg.style.borderRight = '1px solid #111';
                    cursor.classList.remove('on');
                    cursor.classList.add('blink');
                    resolve();
                }, 130);
            }
        })();
    });
}

// ページ内の全タイピングユニットを監視
document.querySelectorAll('.typing-main[data-text]').forEach(mainEl => {
    // 親要素を起点にしてサブタイトル要素を探す
    const unit = mainEl.closest('.typing-unit');
    const subEl = unit ? unit.querySelector('.typing-sub-outer') : null;

    const io = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();

        animateTypingMain(mainEl).then(() => {
            if (subEl) {
                setTimeout(() => animateTypingSub(subEl), 150);
            }
        });
    }, { threshold: 0.4 });

    io.observe(mainEl);
});

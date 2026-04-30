//#region Others_スライドアニメーション

const carousel = document.querySelector('.others_carousel');
const items = document.querySelectorAll('.others_item');
const btnLeft = document.getElementById('btn_left');
const btnRight = document.getElementById('btn_right');
const indicator = document.getElementById('indicator');

let currentIndex = 0;
const total = items.length;

/* ------------------
   インジケーター生成
------------------ */
items.forEach((_, i) => {
  const dot = document.createElement('span');
  dot.classList.add('dot');
  if (i === 0) dot.classList.add('active');
  indicator.appendChild(dot);
});

const dots = document.querySelectorAll('.dot');

/* ------------------
   スライド関数
------------------ */
function updateSlide() {
//   carousel.scrollTo({
//     left: carousel.clientWidth * currentIndex,
//     behavior: 'smooth'
//   });

//   dots.forEach((dot, i) => {
//     dot.classList.toggle('active', i === currentIndex);
//   });

  const target = items[currentIndex];

  carousel.scrollTo({
    left: target.offsetLeft,
    behavior: 'smooth'
  });

  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === currentIndex);
  });
}

/* ------------------
   ボタン操作
------------------ */
btnRight.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % total;
  updateSlide();
  resetAutoSlide(); // ← 追加
});

btnLeft.addEventListener('click', () => {
  currentIndex = (currentIndex - 1 + total) % total;
  updateSlide();
  resetAutoSlide(); // ← 追加
});

/* ------------------
   自動スライド（6秒）
------------------ */
let autoSlide = setInterval(() => {
  currentIndex = (currentIndex + 1) % total;
  updateSlide();
}, 6000);

/* ------------------
   ホバーで停止（おすすめ）
------------------ */
carousel.addEventListener('mouseenter', () => {
  clearInterval(autoSlide);
});

carousel.addEventListener('mouseleave', () => {
  autoSlide = setInterval(() => {
    currentIndex = (currentIndex + 1) % total;
    updateSlide();
  }, 6000);
});

function resetAutoSlide() {
  clearInterval(autoSlide);
  autoSlide = setInterval(() => {
    currentIndex = (currentIndex + 1) % total;
    updateSlide();
  }, 6000);
}

window.addEventListener('resize', () => {
  updateSlide();
});

//#endregion
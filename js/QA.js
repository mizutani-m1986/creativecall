/**
 * Q&Aのアコーディオンを開閉する関数
 * @param {HTMLElement} element - クリックされた質問行の要素
 */
function toggleAccordion(element) {
    // ＋アイコンのアニメーション用クラス（active）を切り替え
    element.classList.toggle('active');

    // 回答部分（answer-wrapper）の表示/非表示クラスを切り替え
    const answer = element.nextElementSibling;
    answer.classList.toggle('show-answer');
}
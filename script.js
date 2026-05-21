document.addEventListener('DOMContentLoaded', () => {
    // 1. Set Current Date
    const dateElement = document.getElementById('current-date');
    const now = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
    dateElement.textContent = now.toLocaleDateString('ko-KR', options);

    // 2. Simulated Comment Ticker for "위로의 한마디 (실시간)"
    const comments = [
        { name: '익명', text: '정말 다행이네요. 앞으로 좋은 일만 가득하시길!' },
        { name: '행복바라기', text: '이런 따뜻한 기사 보면 하루가 행복해집니다.' },
        { name: '토닥토닥', text: '힘내세요! 당신은 결코 혼자가 아닙니다.' },
        { name: '작은손길', text: '저도 조금이나마 도움이 되고 싶어 후원했습니다.' },
        { name: '희망새', text: '봉사자분들 정말 존경스럽습니다. 감사합니다.' },
        { name: '따뜻한맘', text: '눈물이 왈칵 났네요. 다들 건강하시길 바라요.' }
    ];

    const tickerContainer = document.getElementById('comment-ticker');
    let commentIndex = 0;

    function addComment() {
        // Remove oldest comment if there are too many (e.g., more than 4)
        if (tickerContainer.children.length >= 4) {
            tickerContainer.removeChild(tickerContainer.lastChild);
        }

        const comment = comments[commentIndex];
        const commentEl = document.createElement('div');
        commentEl.className = 'comment-item';
        commentEl.innerHTML = `<strong>${comment.name}:</strong> ${comment.text}`;

        // Insert at the top
        tickerContainer.insertBefore(commentEl, tickerContainer.firstChild);

        commentIndex = (commentIndex + 1) % comments.length;
    }

    // Initialize with a few comments
    addComment();
    setTimeout(addComment, 500);
    setTimeout(addComment, 1000);

    // Add new comment every 4 seconds
    setInterval(addComment, 4000);
});

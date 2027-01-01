const THEMES = [
    { keyword: '所愿有回响', wishes: ['愿你认真奔赴的事，都慢慢有回音；没赶上的好事，也换一种方式来找你。', '愿你心里种下的期待，不必独自等待；该来的掌声和拥抱，一个也不少。'] },
    { keyword: '自在有底气', wishes: ['愿你不必活成谁的标准答案，走自己的路，也一路有花、有风、有底气。', '愿你敢说喜欢，也敢说不；把选择权握在手里，把松弛感还给自己。'] },
    { keyword: '热爱有回报', wishes: ['愿你的热爱不只照亮日常，也能带来掌声、机会和踏实的回报。', '愿你灵感常来、行动有力，忙的每一件事，最后都值得。'] },
    { keyword: '钱包有惊喜', wishes: ['愿收入不只稳定，还时不时给你惊喜；喜欢的东西买得起，想去的地方说走就走。', '愿每一份认真都有回报，也愿好运偶尔不讲道理，直接给你一个大红包。'] },
    { keyword: '关系有温度', wishes: ['愿你懂你的人常在身边，不必解释太多；想念的人有回音，珍惜的人都平安。', '愿你被真诚对待，也有余力把温柔给值得的人；每一次相逢都让心里暖一点。'] },
    { keyword: '日子有盼头', wishes: ['愿平凡日子里也常有小小的高光：饭菜正合胃口，消息正好是你期待的。', '愿你醒来有期待，回家有灯光；那些不声不响的幸福，都刚好被你遇见。'] },
    { keyword: '勇敢有回响', wishes: ['愿你迈出去的每一步都算数，试过的事都有收获；就算绕路，也会遇见新风景。', '愿你在重要时刻相信自己，想做的事有勇气开始，也有好运陪你坚持。'] },
    { keyword: '快乐不延期', wishes: ['愿开心不用等到周末，喜欢的事能常做，想见的人能常见。', '愿你少一点“等忙完再说”，多一点现在就去；快乐这件事，今天就开始。'] },
];

const CLOSINGS = [
    '新的一年，愿你不慌不忙，所行皆有光。',
    '你不需要一下子变得更好，只要越来越像自己。',
    '愿这封信替我先到你身边：你值得很多好事。',
    '把旧年的辛苦轻轻放下吧，接下来轮到你收获了。',
    '愿你有爱可奔赴，也有自己的节奏可以守护。',
    '2027 年，愿你遇见惊喜，也成为别人的惊喜。',
];

const form = document.getElementById('fortune-form');
const nameInput = document.getElementById('name-input');
const card = document.getElementById('fortune-card');
const greeting = document.getElementById('fortune-greeting');
const message = document.getElementById('fortune-message');
const category = document.getElementById('fortune-category');
const mantra = document.getElementById('fortune-mantra');
const shareButton = document.getElementById('share-button');
const shareStatus = document.getElementById('share-status');

let activeName = '';

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = nameInput.value.trim().slice(0, 16);
    if (!name) {
        nameInput.focus();
        return;
    }

    revealBlessing(name);
    launchFirework();
});

shareButton.addEventListener('click', async () => {
    const shareUrl = new URL(window.location.href);
    shareUrl.search = '';
    shareUrl.searchParams.set('name', activeName);

    const shareData = {
        title: `李家圣写给${activeName}的新年信`,
        text: `${message.textContent} —— 李家圣`,
        url: shareUrl.href,
    };

    try {
        if (navigator.share) {
            await navigator.share(shareData);
            shareStatus.textContent = '好运已送出 ✨';
        } else if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(shareUrl.href);
            shareStatus.textContent = '专属好运链接已复制，快去分享吧 ✨';
        } else {
            window.prompt('复制这条好运链接，分享给朋友吧：', shareUrl.href);
            shareStatus.textContent = '把好运链接分享给朋友吧 ✨';
        }
    } catch (error) {
        if (error.name !== 'AbortError') {
            console.error('[new-year] 分享失败', error);
            shareStatus.textContent = '分享暂时不可用，请稍后再试。';
        }
    }
});

const params = new URLSearchParams(window.location.search);
const sharedName = (params.get('name') || '').trim().slice(0, 16);
if (sharedName) {
    nameInput.value = sharedName;
    revealBlessing(sharedName);
}

function revealBlessing(name) {
    activeName = name;
    const seed = hashName(name);
    const theme = THEMES[seed % THEMES.length];
    const wish = theme.wishes[Math.floor(seed / THEMES.length) % theme.wishes.length];
    const closing = CLOSINGS[Math.floor(seed / (THEMES.length * theme.wishes.length)) % CLOSINGS.length];

    greeting.textContent = `TO · ${name}`;
    message.textContent = `${name}，${wish}`;
    category.textContent = `你在 2027 的专属关键词 · ${theme.keyword}`;
    mantra.textContent = closing;
    shareStatus.textContent = '';
    card.hidden = false;
}

function hashName(name) {
    let hash = 2166136261;
    for (const character of name) {
        hash ^= character.codePointAt(0);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

/* Canvas firework bursts keep the celebration independent of any external assets. */
const canvas = document.getElementById('fireworks');
const context = canvas.getContext('2d');
const particles = [];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const colors = ['#ffd68a', '#f28b73', '#f5c2a1', '#fff1cc', '#d8a4c5'];
let frame = 0;

function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

if (!reduceMotion) {
    window.setInterval(() => launchFirework(), 2600);
    requestAnimationFrame(animateFireworks);
}

function launchFirework() {
    const x = window.innerWidth * (0.18 + Math.random() * 0.64);
    const y = window.innerHeight * (0.14 + Math.random() * 0.5);
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = reduceMotion ? 14 : 42;

    for (let index = 0; index < count; index += 1) {
        const angle = (Math.PI * 2 * index) / count;
        const speed = 0.8 + Math.random() * 2.4;
        particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 45 + Math.random() * 20,
            color,
        });
    }

    if (reduceMotion) {
        drawFireworks();
        window.setTimeout(() => context.clearRect(0, 0, window.innerWidth, window.innerHeight), 350);
    }
}

function animateFireworks() {
    requestAnimationFrame(animateFireworks);
    if (++frame % 2 !== 0) return;
    drawFireworks();
}

function drawFireworks() {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.025;
        particle.life -= 1;
        context.globalAlpha = Math.min(particle.life / 24, 1);
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, 1.7, 0, Math.PI * 2);
        context.fill();
        if (particle.life <= 0) particles.splice(index, 1);
    }
    context.globalAlpha = 1;
}

if (!reduceMotion) {
    window.setTimeout(() => launchFirework(), 800);
}

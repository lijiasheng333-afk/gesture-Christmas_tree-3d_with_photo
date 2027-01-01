const FORTUNES = [
    { message: '好运正在排队，你在 VIP 通道。', category: '好运指数 · 99%' },
    { message: '新年开门红，连闹钟都会对你温柔一点。', category: '睡眠质量 · 稳步上升' },
    { message: '今年不做计划通，做什么都通。', category: '行动力 · 加满 buff' },
    { message: '钱包余额即将刷新，请做好惊喜准备。', category: '财富运 · 有进账' },
    { message: '你的努力正在偷偷发芽，春天就能看见。', category: '事业运 · 持续 loading' },
    { message: '今年的快乐不限量，烦恼记得及时清仓。', category: '快乐值 · 爆表预警' },
    { message: '好事会发生，外卖也会准时到。', category: '生活运 · 双喜临门' },
    { message: '你会遇见更好的自己，也会遇见更好吃的。', category: '综合运 · 全面开花' },
];

const form = document.getElementById('fortune-form');
const nameInput = document.getElementById('name-input');
const card = document.getElementById('fortune-card');
const greeting = document.getElementById('fortune-greeting');
const message = document.getElementById('fortune-message');
const category = document.getElementById('fortune-category');
const shareButton = document.getElementById('share-button');
const shareStatus = document.getElementById('share-status');

let activeFortune = null;
let activeName = '';

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = nameInput.value.trim().slice(0, 16);
    const fortuneIndex = randomIndex(FORTUNES.length);
    revealFortune(name, fortuneIndex);
    launchFirework();
});

shareButton.addEventListener('click', async () => {
    const shareUrl = new URL(window.location.href);
    shareUrl.search = '';
    shareUrl.searchParams.set('name', activeName);
    shareUrl.searchParams.set('luck', String(activeFortune));

    const shareData = {
        title: '2027 好运盲盒',
        text: `${activeName ? `${activeName}的` : '我的'}2027好运签：${FORTUNES[activeFortune].message}`,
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
const sharedFortune = Number(params.get('luck'));
if (params.has('luck') && Number.isInteger(sharedFortune) && sharedFortune >= 0 && sharedFortune < FORTUNES.length) {
    nameInput.value = sharedName;
    revealFortune(sharedName, sharedFortune);
}

function revealFortune(name, fortuneIndex) {
    activeName = name;
    activeFortune = fortuneIndex;
    const fortune = FORTUNES[fortuneIndex];
    greeting.textContent = name ? `${name}，接好这份好运！` : '接好这份好运！';
    message.textContent = fortune.message;
    category.textContent = fortune.category;
    shareStatus.textContent = '';
    card.hidden = false;
}

function randomIndex(length) {
    if (window.crypto?.getRandomValues) {
        const value = new Uint32Array(1);
        window.crypto.getRandomValues(value);
        return value[0] % length;
    }
    return Math.floor(Math.random() * length);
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

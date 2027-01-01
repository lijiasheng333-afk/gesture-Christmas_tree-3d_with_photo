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
const music = document.getElementById('new-year-music');
const musicToggle = document.getElementById('music-toggle');
const musicLabel = document.getElementById('music-label');

let activeName = '';
let musicShouldPlay = false;
music.volume = 0.55;

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = nameInput.value.trim().slice(0, 16);
    if (!name) {
        nameInput.focus();
        return;
    }

    revealBlessing(name);
    void playMusic();
});

musicToggle.addEventListener('click', () => {
    if (music.paused) {
        void playMusic();
    } else {
        musicShouldPlay = false;
        music.pause();
    }
});

music.addEventListener('play', updateMusicButton);
music.addEventListener('pause', updateMusicButton);
music.addEventListener('error', () => {
    musicLabel.textContent = '重试播放音乐';
    shareStatus.textContent = '音乐暂时无法载入，检查网络后点音符重试。';
});
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && musicShouldPlay && music.paused) void playMusic();
    if (document.hidden) {
        if (fireworkTimer !== null) {
            window.clearTimeout(fireworkTimer);
            fireworkTimer = null;
        }
        if (animationFrameId !== null) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        lastFrameTime = 0;
        return;
    }

    if (fireworksActive && !reduceMotion) {
        scheduleFireworks();
        requestFireworksFrame();
    }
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
    startFireworks();
}

function hashName(name) {
    let hash = 2166136261;
    for (const character of name) {
        hash ^= character.codePointAt(0);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

const canvas = document.getElementById('fireworks');
const context = canvas.getContext('2d');
const rockets = [];
const sparks = [];
const flares = [];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let isMobile = window.matchMedia('(max-width: 600px), (pointer: coarse)').matches;
const colors = [0, 18, 38, 52, 92, 130, 165, 190, 215, 245, 278, 310, 335];
let maxSparks = isMobile ? 760 : 2200;
let burstSize = isMobile ? 120 : 190;
let fireworksActive = false;
let animationFrameId = null;
let fireworkTimer = null;
let lastFrameTime = 0;

function resizeCanvas() {
    isMobile = window.matchMedia('(max-width: 600px), (pointer: coarse)').matches;
    maxSparks = isMobile ? 760 : 2200;
    burstSize = isMobile ? 120 : 190;

    const requestedRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
    const pixelLimitRatio = Math.sqrt(8_000_000 / (window.innerWidth * window.innerHeight));
    const ratio = Math.min(requestedRatio, pixelLimitRatio);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (sparks.length > maxSparks) sparks.splice(0, sparks.length - maxSparks);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function startFireworks() {
    if (reduceMotion) {
        explode(window.innerWidth / 2, window.innerHeight * 0.35, colors[0], 24, true);
        drawSparks(1);
        window.setTimeout(() => context.clearRect(0, 0, window.innerWidth, window.innerHeight), 900);
        return;
    }

    if (fireworksActive) {
        launchRocket();
        return;
    }

    fireworksActive = true;
    launchRocket();
    window.setTimeout(launchRocket, 240);
    scheduleFireworks();
    requestFireworksFrame();
}

function scheduleFireworks() {
    if (!fireworksActive || document.hidden || fireworkTimer !== null) return;
    fireworkTimer = window.setTimeout(() => {
        fireworkTimer = null;
        if (!fireworksActive || document.hidden) return;
        launchRocket();
        if (Math.random() > (isMobile ? 0.58 : 0.42)) {
            window.setTimeout(launchRocket, 110 + Math.random() * 110);
        }
        scheduleFireworks();
    }, isMobile ? 320 + Math.random() * 160 : 240 + Math.random() * 210);
}

function launchRocket() {
    const x = window.innerWidth * (0.07 + Math.random() * 0.86);
    const targetY = window.innerHeight * (0.1 + Math.random() * 0.48);
    const color = colors[Math.floor(Math.random() * colors.length)];

    rockets.push({
        x,
        y: window.innerHeight + 8,
        previousX: x,
        previousY: window.innerHeight + 8,
        targetY,
        velocityX: (Math.random() - 0.5) * 1.4,
        velocityY: -(isMobile ? 8 + Math.random() * 2.5 : 7 + Math.random() * 3.2),
        color,
    });
}

function explode(x, y, color, count = burstSize, ring = Math.random() > 0.76) {
    const excess = sparks.length + count - maxSparks;
    if (excess > 0) sparks.splice(0, excess);
    if (flares.length > (isMobile ? 5 : 10)) flares.shift();
    flares.push({
        x,
        y,
        color,
        life: 28,
        maxLife: 28,
        maxRadius: isMobile ? 48 : 76,
    });

    const offset = Math.random() * Math.PI * 2;
    for (let index = 0; index < count; index += 1) {
        const angle = offset + (Math.PI * 2 * index) / count;
        const speed = ring ? 3.4 + Math.random() * 1.1 : 0.7 + Math.random() ** 0.42 * 6.4;
        const hue = Math.random() > 0.36
            ? color
            : colors[Math.floor(Math.random() * colors.length)];
        const velocityX = Math.cos(angle) * speed;
        const velocityY = Math.sin(angle) * speed;

        sparks.push({
            x,
            y,
            previousX: x,
            previousY: y,
            velocityX,
            velocityY,
            drag: 0.984 + Math.random() * 0.011,
            gravity: 0.025 + Math.random() * 0.025,
            life: (isMobile ? 55 : 75) + Math.random() * (isMobile ? 40 : 60),
            radius: 0.8 + Math.random() * (isMobile ? 1.6 : 2.2),
            hue,
            twinkle: Math.random() > 0.64,
        });
    }

    if (!isMobile && Math.random() > 0.68 && sparks.length < maxSparks - 40) {
        window.setTimeout(() => explode(
            x + (Math.random() - 0.5) * 70,
            y + (Math.random() - 0.5) * 55,
            colors[Math.floor(Math.random() * colors.length)],
            42,
            true,
        ), 100 + Math.random() * 140);
    }
}

function requestFireworksFrame() {
    if (!fireworksActive || document.hidden || animationFrameId !== null) return;
    animationFrameId = requestAnimationFrame(animateFireworks);
}

function animateFireworks(timestamp) {
    animationFrameId = null;
    if (!fireworksActive || document.hidden) return;

    const dt = lastFrameTime === 0
        ? 1
        : Math.min((timestamp - lastFrameTime) / (1000 / 60), 2);
    lastFrameTime = timestamp;
    drawSparks(dt);
    drawRockets(dt);
    requestFireworksFrame();
}

function drawRockets(dt) {
    context.save();
    context.lineCap = 'round';

    for (let index = rockets.length - 1; index >= 0; index -= 1) {
        const rocket = rockets[index];
        rocket.previousX = rocket.x;
        rocket.previousY = rocket.y;
        rocket.x += rocket.velocityX * dt;
        rocket.y += rocket.velocityY * dt;
        rocket.velocityY += 0.035 * dt;

        context.beginPath();
        context.moveTo(rocket.previousX, rocket.previousY);
        context.lineTo(rocket.x, rocket.y);
        context.strokeStyle = `hsla(${rocket.color}, 100%, 78%, 0.95)`;
        context.lineWidth = 2.4;
        context.shadowBlur = isMobile ? 7 : 16;
        context.shadowColor = `hsl(${rocket.color}, 100%, 70%)`;
        context.stroke();

        if (rocket.y <= rocket.targetY || rocket.velocityY >= 0) {
            explode(rocket.x, rocket.y, rocket.color);
            rockets.splice(index, 1);
        }
    }

    context.restore();
}

function drawSparks(dt) {
    context.save();
    context.lineCap = 'round';
    context.globalCompositeOperation = 'destination-out';
    context.fillStyle = `rgba(0, 0, 0, ${isMobile ? 0.36 : 0.25})`;
    context.fillRect(0, 0, window.innerWidth, window.innerHeight);
    context.globalCompositeOperation = 'lighter';

    for (let index = flares.length - 1; index >= 0; index -= 1) {
        const flare = flares[index];
        flare.life -= dt;
        const progress = 1 - flare.life / flare.maxLife;
        const radius = Math.max(2, flare.maxRadius * progress);
        const alpha = Math.min(0.42, (flare.life / flare.maxLife) * 0.52);
        const glow = context.createRadialGradient(flare.x, flare.y, 0, flare.x, flare.y, radius);
        glow.addColorStop(0, `hsla(${flare.color}, 100%, 78%, ${alpha})`);
        glow.addColorStop(0.32, `hsla(${flare.color}, 100%, 62%, ${alpha * 0.42})`);
        glow.addColorStop(1, `hsla(${flare.color}, 100%, 50%, 0)`);
        context.fillStyle = glow;
        context.fillRect(flare.x - radius, flare.y - radius, radius * 2, radius * 2);
        if (flare.life <= 0) flares.splice(index, 1);
    }

    for (let index = sparks.length - 1; index >= 0; index -= 1) {
        const spark = sparks[index];
        spark.previousX = spark.x;
        spark.previousY = spark.y;
        spark.x += spark.velocityX * dt;
        spark.y += spark.velocityY * dt;
        spark.velocityX *= spark.drag ** dt;
        spark.velocityY = spark.velocityY * spark.drag ** dt + spark.gravity * dt;
        spark.life -= dt;

        const alpha = Math.min(1, spark.life / 20) * (spark.twinkle && Math.random() > 0.8 ? 0.34 : 1);
        context.beginPath();
        context.moveTo(spark.previousX, spark.previousY);
        context.lineTo(spark.x, spark.y);
        context.strokeStyle = `hsla(${spark.hue}, 100%, 72%, ${alpha})`;
        context.lineWidth = spark.radius;
        context.shadowBlur = isMobile ? 0 : spark.radius * 4;
        if (!isMobile) context.shadowColor = `hsl(${spark.hue}, 100%, 68%)`;
        context.stroke();

        if (spark.life <= 0) sparks.splice(index, 1);
    }

    context.restore();
}

async function playMusic() {
    musicShouldPlay = true;
    try {
        await music.play();
        shareStatus.textContent = '';
    } catch (error) {
        console.error('[new-year] 背景音乐播放失败', error);
        musicShouldPlay = false;
        musicLabel.textContent = '点我播放音乐';
        shareStatus.textContent = '浏览器暂未允许播放，请点右上角音符重试。';
    }
}

function updateMusicButton() {
    const playing = !music.paused;
    musicToggle.setAttribute('aria-pressed', String(playing));
    musicToggle.setAttribute('aria-label', playing ? '暂停新年音乐' : '开启新年音乐');
    musicLabel.textContent = playing ? '音乐播放中 · 点击暂停' : '开启新年音乐';
}

const params = new URLSearchParams(window.location.search);
const sharedName = (params.get('name') || '').trim().slice(0, 16);
if (sharedName) {
    nameInput.value = sharedName;
    revealBlessing(sharedName);
}

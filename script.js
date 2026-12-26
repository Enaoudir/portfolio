/* ==========================================================================
   Portfolio — comportements : thème, langue, menu, filtres, vidéos, terminal
   ========================================================================== */

const CV_FILES = {
    fr: 'cv/CV-Aboubacar-Hamidou-Ridouane.pdf',
    en: 'cv/CV-Aboubacar-Hamidou-Ridouane-EN.pdf'
};

/* ---------- 1. Thème clair / sombre ---------- */
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.innerHTML = theme === 'dark'
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
}

applyTheme(document.documentElement.getAttribute('data-theme') || 'light');

themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    applyTheme(next);
});

/* ---------- 2. Langue FR / EN ---------- */
const i18nNodes = document.querySelectorAll('[data-i18n]');
const frTexts = new Map();
i18nNodes.forEach(el => frTexts.set(el, el.innerHTML));

const frMeta = {
    title: document.title,
    description: document.querySelector('meta[name="description"]').content
};

let currentLang = 'fr';

function setLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'fr';
    const en = window.I18N_EN || {};

    i18nNodes.forEach(el => {
        const key = el.dataset.i18n;
        el.innerHTML = currentLang === 'en' && en[key] ? en[key] : frTexts.get(el);
    });

    document.documentElement.lang = currentLang;
    document.title = currentLang === 'en' ? en['meta.title'] : frMeta.title;
    document.querySelector('meta[name="description"]').content =
        currentLang === 'en' ? en['meta.description'] : frMeta.description;

    document.querySelectorAll('.cv-link').forEach(a => a.setAttribute('href', CV_FILES[currentLang]));

    document.querySelectorAll('.lang-switch button').forEach(b =>
        b.classList.toggle('active', b.dataset.lang === currentLang));

    localStorage.setItem('lang', currentLang);
}

document.querySelectorAll('.lang-switch button').forEach(b =>
    b.addEventListener('click', () => setLanguage(b.dataset.lang)));

setLanguage(localStorage.getItem('lang') || 'fr');

/* ---------- 3. Menu mobile ---------- */
const navLinks = document.getElementById('nav-links');
document.getElementById('menu-toggle').addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

/* ---------- 4. Filtres des projets ---------- */
const projects = document.querySelectorAll('.project');
const filters = document.querySelectorAll('.filter');

filters.forEach(btn => {
    const f = btn.dataset.filter;
    const n = f === 'all'
        ? projects.length
        : [...projects].filter(p => p.dataset.category.split(' ').includes(f)).length;
    btn.querySelector('.count').textContent = n;

    btn.addEventListener('click', () => {
        filters.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        projects.forEach(p => {
            p.hidden = !(f === 'all' || p.dataset.category.split(' ').includes(f));
        });
    });
});

/* ---------- 5. Durée des vidéos ---------- */
document.querySelectorAll('.video-duration').forEach(el => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.src = el.dataset.src;
    v.addEventListener('loadedmetadata', () => {
        const m = Math.floor(v.duration / 60);
        const s = String(Math.floor(v.duration % 60)).padStart(2, '0');
        el.textContent = `${m}:${s}`;
        v.removeAttribute('src');
        v.load();
    });
    v.addEventListener('error', () => { el.textContent = '—'; });
});

/* ---------- 6. Lecteur vidéo ---------- */
function openVideoModal(url) {
    const modal = document.getElementById('video-modal');
    const video = document.getElementById('modal-video');
    video.src = url;
    modal.classList.add('active');
    video.play();
}

function openYoutubeModal(id) {
    const modal = document.getElementById('video-modal');
    const video = document.getElementById('modal-video');
    const embed = document.getElementById('modal-embed');
    video.hidden = true;
    embed.hidden = false;
    embed.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
        '?autoplay=1&rel=0" title="YouTube" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    modal.classList.add('active');
}

function closeVideoModal() {
    const modal = document.getElementById('video-modal');
    const video = document.getElementById('modal-video');
    const embed = document.getElementById('modal-embed');
    embed.innerHTML = '';
    embed.hidden = true;
    video.hidden = false;
    video.pause();
    video.removeAttribute('src');
    video.load();
    modal.classList.remove('active');
}

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeVideoModal();
});

/* ---------- 7. Apparition douce au défilement ---------- */
if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                io.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px 0px -60px 0px' });

    document.querySelectorAll('.section-head, .project, .tl-item, .skill-group, .card, .media-card, .event, .terminal, .contact')
        .forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

/* ---------- 8. Terminal ---------- */
const TERMINAL = {
    fr: {
        help: 'Commandes disponibles :\n  about     Qui suis-je\n  skills    Compétences clés\n  projects  Projets récents\n  contact   Coordonnées\n  cv        Télécharger mon CV (PDF)\n  clear     Effacer la console',
        about: 'Aboubacar Hamidou Ridouane — Ingénieur IA & Développeur Mobile, Niamey.\nMaster en informatique (UAM, mention Bien). Cofondateur d\'Edu Niger.',
        skills: 'IA & NLP  : Python, PyTorch, Hugging Face, LLM, LoRA/PEFT, RAG\nMobile    : Flutter/Dart, Android (Java), MVC/MVVM\nBackend   : API REST PHP, MySQL, PostgreSQL',
        projects: 'IA souveraine du Niger (mémoire de Master)\nEduna, l\'assistant IA d\'EduNiger\nCAT-INNOV (Flutter) · EduNiger · BaseUAM · Starconnect',
        contact: 'Email    : aboubacarhamidouridouane@gmail.com\nWhatsApp : +227 80 92 94 40\nGitHub   : github.com/Enaoudir',
        cv: 'Téléchargement du CV...',
        unknown: c => `Commande inconnue : ${c}. Tapez help.`
    },
    en: {
        help: 'Available commands:\n  about     Who I am\n  skills    Key skills\n  projects  Recent projects\n  contact   Contact details\n  cv        Download my resume (PDF)\n  clear     Clear the console',
        about: 'Aboubacar Hamidou Ridouane — AI Engineer & Mobile Developer, Niamey.\nMaster\'s in Computer Science (UAM, with honours). Co-founder of Edu Niger.',
        skills: 'AI & NLP : Python, PyTorch, Hugging Face, LLMs, LoRA/PEFT, RAG\nMobile   : Flutter/Dart, Android (Java), MVC/MVVM\nBackend  : PHP REST APIs, MySQL, PostgreSQL',
        projects: 'Sovereign AI for Niger (Master\'s thesis)\nEduna, EduNiger\'s AI assistant\nCAT-INNOV (Flutter) · EduNiger · BaseUAM · Starconnect',
        contact: 'Email    : aboubacarhamidouridouane@gmail.com\nWhatsApp : +227 80 92 94 40\nGitHub   : github.com/Enaoudir',
        cv: 'Downloading the resume...',
        unknown: c => `Unknown command: ${c}. Type help.`
    }
};

const termInput = document.getElementById('terminal-input');
const termBody = document.getElementById('terminal-body');

function termPrint(text, cls) {
    const line = document.createElement('div');
    line.className = 'terminal-line ' + cls;
    line.textContent = text;
    termBody.appendChild(line);
}

termInput.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const cmd = termInput.value.trim().toLowerCase();
    termInput.value = '';
    if (!cmd) return;

    const t = TERMINAL[currentLang];
    if (cmd === 'clear') {
        termBody.innerHTML = '';
        return;
    }
    termPrint(cmd, 'cmd');
    if (cmd === 'unknown' || !(cmd in t)) {
        termPrint(t.unknown(cmd), 'err');
    } else {
        termPrint(t[cmd], 'out');
        if (cmd === 'cv') document.querySelector('.cv-link').click();
    }
    termBody.scrollTop = termBody.scrollHeight;
});

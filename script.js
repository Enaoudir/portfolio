/* --------------------------------------------------------------------------
 * 0bis. FORCE SCROLL TO TOP ON LOAD (Accueil)
 * -------------------------------------------------------------------------- */
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);
window.addEventListener('load', () => window.scrollTo(0, 0));

/* --------------------------------------------------------------------------
 * 0. AUTO-EXTRACT VIDEO DURATIONS
 * -------------------------------------------------------------------------- */
function formatDuration(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes} MIN ${String(seconds).padStart(2, '0')}s`;
}

document.querySelectorAll('.video-duration').forEach(el => {
    const src = el.dataset.src;
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.src = src;
    tempVideo.addEventListener('loadedmetadata', function () {
        el.textContent = formatDuration(tempVideo.duration);
        tempVideo.removeAttribute('src');
        tempVideo.load();
    });
    tempVideo.addEventListener('error', function () {
        el.textContent = '—';
    });
});

/* --------------------------------------------------------------------------
 * 1. NEURAL MESH CANVAS ANIMATION
 * -------------------------------------------------------------------------- */
const canvas = document.getElementById('neural-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
const particleCount = 70;
const maxDistance = 150;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.8;
        this.vy = (Math.random() - 0.5) * 0.8;
        this.radius = Math.random() * 2 + 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#06b6d4';
        ctx.fill();
    }
}

for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
}

function animateCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < maxDistance) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(6, 182, 212, ${1 - dist / maxDistance * 0.8})`;
                ctx.lineWidth = 0.6;
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animateCanvas);
}
animateCanvas();

/* --------------------------------------------------------------------------
 * 2. PROJECT FILTERING
 * -------------------------------------------------------------------------- */
function filterProjects(category) {
    const cards = document.querySelectorAll('.project-card');
    const buttons = document.querySelectorAll('.filter-btn');

    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    cards.forEach(card => {
        if (category === 'all' || card.getAttribute('data-category') === category) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

/* --------------------------------------------------------------------------
 * 3. VIDEO MODAL LIGHTBOX
 * -------------------------------------------------------------------------- */
function openVideoModal(videoUrl) {
    const modal = document.getElementById('video-modal');
    const video = document.getElementById('modal-video');
    video.src = videoUrl;
    modal.classList.add('active');
    video.play();
}

function closeVideoModal() {
    const modal = document.getElementById('video-modal');
    const video = document.getElementById('modal-video');
    video.pause();
    video.src = '';
    modal.classList.remove('active');
}

/* --------------------------------------------------------------------------
 * 4. INTERACTIVE TERMINAL LOGIC
 * -------------------------------------------------------------------------- */
const terminalInput = document.getElementById('terminal-input');
const terminalBody = document.getElementById('terminal-body');

const commands = {
    'help': 'Commandes disponibles:\n - skills : Affiche les compétences clés (IA & Mobile)\n - projects : Liste des projets récents\n - contact : Coordonnées directes\n - cv : Télécharge mon CV (PDF)\n - clear : Efface l\'écran de la console',
    'skills': 'Compétences Principales:\n [1] IA / LLM: RAG, Fine-Tuning (LoRA), LangChain, Gemma\n [2] Deep Learning: PyTorch, HuggingFace\n [3] Computer Vision: YOLO, OpenCV\n [4] Développement Mobile: applications Android & iOS',
    'projects': 'Projets Phares:\n -> IA Souveraine du Niger (questions en langage naturel sur les données de l\'INS)\n -> EDUNA, l\'assistant IA d\'EduNiger (basé sur Gemma)\n -> CAT-INNOV, application mobile universitaire (Flutter)\n -> BaseUAM (baseuam.org) et Starconnect (starconnect.store)',
    'cv': 'Téléchargement du CV en cours... (cv/CV-Aboubacar-Hamidou-Ridouane.pdf)',
    'contact': 'Contact Direct:\n Email: aboubacarhamidouridouane@gmail.com\n WhatsApp: +227 80 92 94 40',
    'clear': 'CLEAR'
};

terminalInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
        const inputVal = this.value.trim().toLowerCase();

        // Add command row to output
        const cmdRow = document.createElement('div');
        cmdRow.className = 'terminal-output';
        cmdRow.innerHTML = `<span class="prompt">guest@aboubacar-ai:~$</span> ${this.value}`;
        terminalBody.appendChild(cmdRow);

        // Output result
        if (inputVal === 'clear') {
            terminalBody.innerHTML = '';
        } else if (commands[inputVal]) {
            if (inputVal === 'cv') {
                const link = document.querySelector('a[data-goatcounter-click="telechargement-cv"]');
                if (link) link.click();
            }
            const resRow = document.createElement('div');
            resRow.className = 'terminal-output';
            resRow.style.color = 'var(--cyan-primary)';
            resRow.textContent = commands[inputVal];
            terminalBody.appendChild(resRow);
        } else if (inputVal !== '') {
            const errRow = document.createElement('div');
            errRow.className = 'terminal-output';
            errRow.style.color = '#ef4444';
            errRow.textContent = `Commande inconnue: '${inputVal}'. Tapez 'help' pour la liste.`;
            terminalBody.appendChild(errRow);
        }

        this.value = '';
        terminalBody.scrollTop = terminalBody.scrollHeight;
    }
});
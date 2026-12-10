// Звуковой движок на базе Web Audio API (не требует mp3 файлов)
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function initAudio() {
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, type, duration, vol = 0.1) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    // Плавное затухание
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

const SFX = {
    drawLine: () => playTone(600, 'sine', 0.1, 0.05),
    captureBox: () => {
        // Приятный аккорд при захвате
        playTone(523.25, 'triangle', 0.3, 0.1); // C5
        setTimeout(() => playTone(659.25, 'triangle', 0.4, 0.1), 50); // E5
        setTimeout(() => playTone(783.99, 'triangle', 0.5, 0.1), 100); // G5
    },
    combo: () => {
        // Восходящее арпеджио для комбо
        playTone(440, 'square', 0.2, 0.05);
        setTimeout(() => playTone(554.37, 'square', 0.2, 0.05), 100);
        setTimeout(() => playTone(659.25, 'square', 0.3, 0.05), 200);
    },
    win: () => {
        playTone(523.25, 'sine', 0.2, 0.1);
        setTimeout(() => playTone(659.25, 'sine', 0.2, 0.1), 150);
        setTimeout(() => playTone(783.99, 'sine', 0.4, 0.1), 300);
        setTimeout(() => playTone(1046.50, 'sine', 0.6, 0.1), 450);
    }
};

// Разблокировка аудио при первом клике
document.addEventListener('click', initAudio, { once: true });

// Магия: Наблюдаем за изменениями в DOM и добавляем эффекты
document.addEventListener('DOMContentLoaded', () => {
    // Настраиваем размер Canvas под экран
    const canvas = document.getElementById('fx-canvas');
    if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    let lastBoxTime = 0;
    let comboCount = 0;
    const board = document.querySelector('.board') || document.body;

    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            // 1. Если добавлена линия
            if (mutation.addedNodes.length > 0) {
                mutation.addedNodes.forEach(node => {
                    if (node.classList && node.classList.contains('line')) {
                        SFX.drawLine();
                    }
                    
                    // 2. Если захвачен квадрат (узел с классом box или cell)
                    if (node.classList && (node.classList.contains('box') || node.classList.contains('cell-captured'))) {
                        const rect = node.getBoundingClientRect();
                        const centerX = rect.left + rect.width / 2;
                        const centerY = rect.top + rect.height / 2;
                        
                        // Добавляем класс для анимации
                        node.classList.add('box-captured');
                        
                        // Спавним конфетти
                        if (window.spawnParticles) {
                            const color = window.getComputedStyle(node).backgroundColor;
                            window.spawnParticles(centerX, centerY, 30, [color, '#ffffff']);
                        }

                        // Логика комбо (если два квадрата захвачены менее чем за 800мс)
                        const now = Date.now();
                        if (now - lastBoxTime < 800) {
                            comboCount++;
                            SFX.combo();
                            document.body.classList.add('shake');
                            setTimeout(() => document.body.classList.remove('shake'), 400);
                        } else {
                            comboCount = 1;
                            SFX.captureBox();
                        }
                        lastBoxTime = now;
                    }
                });
            }
        });
    });

    // Слушаем весь документ на добавление новых элементов
    observer.observe(board, { childList: true, subtree: true });
});

// Кнопка управления звуком
document.addEventListener('DOMContentLoaded', () => {
    const muteBtn = document.createElement('button');
    muteBtn.innerHTML = '🔊';
    muteBtn.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:10000;width:48px;height:48px;border-radius:50%;background:#2f3542;color:#fff;border:1px solid #57606f;font-size:20px;cursor:pointer;transition:0.2s;';
    document.body.appendChild(muteBtn);

    let isMuted = localStorage.getItem('dots-muted') === 'true';
    if (isMuted) {
        muteBtn.innerHTML = '🔇';
        audioCtx = null; // Отключаем звук
    }

    muteBtn.addEventListener('click', () => {
        isMuted = !isMuted;
        localStorage.setItem('dots-muted', isMuted);
        if (isMuted) {
            muteBtn.innerHTML = '🔇';
            if (audioCtx) audioCtx.suspend();
        } else {
            muteBtn.innerHTML = '🔊';
            if (!audioCtx) initAudio();
            else audioCtx.resume();
        }
    });
});

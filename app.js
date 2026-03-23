// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getDatabase, ref, onValue, push } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-database.js";

// TODO: Replace this with your actual Firebase config from the console!
const firebaseConfig = {
    apiKey: "AIzaSyDR3sUhmrjz59RSVAD7b1Z1bNHVGOQnuXc",
    authDomain: "daclicker-965c8.firebaseapp.com",
    databaseURL: "https://daclicker-965c8-default-rtdb.firebaseio.com",
    projectId: "daclicker-965c8",
    storageBucket: "daclicker-965c8.firebasestorage.app",
    messagingSenderId: "570755345380",
    appId: "1:570755345380:web:a6a08d73a55328aa8975f1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Game State
let gameState = 'idle'; // 'idle', 'running'
let startTime;
let elapsedTime = 0;
let timerInterval;

// DOM Elements
const timerDisplay = document.getElementById('timer');
const actionBtn = document.getElementById('action-btn');
const nameInput = document.getElementById('player-name');
const lastScoreDisplay = document.getElementById('last-score-display');
const resultsBtn = document.getElementById('results-btn');
const modal = document.getElementById('results-modal');
const closeModal = document.querySelector('.close-btn');
const leaderboardBody = document.getElementById('leaderboard-body');

// 1. Firebase Listeners
const scoresRef = ref(db, 'scores');
onValue(scoresRef, (snapshot) => {
    console.log('Leaderboard updated from Firebase');
    const data = snapshot.val();
    if (data) {
        // Convert to array and sort
        const scores = Object.values(data);
        scores.sort((a, b) => a.time_ms - b.time_ms);
        // Only keep top 100
        renderLeaderboard(scores.slice(0, 100));
    } else {
        renderLeaderboard([]);
    }
});

// 2. Game Logic
function startTimer() {
    startTime = performance.now();
    timerInterval = setInterval(() => {
        elapsedTime = performance.now() - startTime;
        updateDisplay(elapsedTime);
    }, 13); // ~75fps update rate
}

function stopTimer() {
    clearInterval(timerInterval);
    const finalTime = elapsedTime;
    const name = nameInput.value.trim() || 'Anonymous';

    // Save to DB
    saveScore(name, finalTime);

    lastScoreDisplay.innerText = `Last: ${(finalTime / 1000).toFixed(3)}s by ${name}`;
}

function updateDisplay(ms) {
    const seconds = Math.floor(ms / 1000);
    const milliseconds = Math.floor(ms % 1000);

    const secStr = String(seconds).padStart(2, '0');
    const msStr = String(milliseconds).padStart(3, '0');

    timerDisplay.innerHTML = `${secStr}.${msStr}`;
}

function resetGame() {
    elapsedTime = 0;
    updateDisplay(0);
}

// State Toggler
actionBtn.addEventListener('click', () => {
    if (gameState === 'idle') {
        // Start
        gameState = 'running';
        actionBtn.innerText = 'STOP';
        actionBtn.className = 'game-btn running';
        resetGame();
        startTimer();
    } else {
        // Stop
        gameState = 'idle';
        actionBtn.innerText = 'START';
        actionBtn.className = 'game-btn idle';
        stopTimer();
    }
});

// 3. Database Operations
function saveScore(name, timeMs) {
    // We add the date on the client side now
    const dateStr = new Date().toLocaleDateString('en-US');
    const newScore = {
        name: name,
        time_ms: timeMs,
        date: dateStr
    };

    // Push the new score to Firebase Realtime Database
    push(scoresRef, newScore);
}

function renderLeaderboard(scores) {
    leaderboardBody.innerHTML = '';

    scores.forEach((score, index) => {
        const tr = document.createElement('tr');
        const timeSec = (score.time_ms / 1000).toFixed(3);

        let rankHtml = (index + 1);
        if (index === 0) rankHtml = `<i class="fa-solid fa-trophy text-warning"></i> ${index + 1}`;

        tr.innerHTML = `
            <td>${rankHtml}</td>
            <td>${score.name}</td>
            <td class="text-neon-pink">${timeSec}s</td>
            <td>${score.date}</td>
        `;
        leaderboardBody.appendChild(tr);
    });
}

// 4. Modal Handling
resultsBtn.addEventListener('click', () => {
    modal.classList.add('active');
});

closeModal.addEventListener('click', () => {
    modal.classList.remove('active');
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
    }
});

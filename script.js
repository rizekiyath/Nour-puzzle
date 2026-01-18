

// Liste des mots
const words = [
    { word: 'ALLAH', hint: 'Le Créateur de l\'univers', arabic: 'الله' },
    { word: 'SALAT', hint: 'La prière, un des 5 piliers', arabic: 'صلاة' },
    { word: 'ZAKAT', hint: 'L\'aumône obligatoire', arabic: 'زكاة' },
    { word: 'SALAM', hint: 'La paix', arabic: 'سلام' },
    { word: 'IMAN', hint: 'La foi', arabic: 'إيمان' },
    { word: 'CORAN', hint: 'Le livre sacré', arabic: 'قرآن' },
    { word: 'RAMADAN', hint: 'Le mois de jeûne', arabic: 'رمضان' },
    { word: 'KAABA', hint: 'La maison sacrée à La Mecque', arabic: 'كعبة' },
    { word: 'HAJJ', hint: 'Le pèlerinage', arabic: 'حج' },
    { word: 'SAWM', hint: 'Le jeûne', arabic: 'صوم' },
    { word: 'ISLAM', hint: 'La soumission à Dieu', arabic: 'إسلام' },
    { word: 'MOHAMMED', hint: 'Le dernier prophète', arabic: 'محمد' },
    { word: 'JANNAH', hint: 'Le paradis', arabic: 'جنة' },
    { word: 'TAHARA', hint: 'La purification', arabic: 'طهارة' },
    { word: 'SABR', hint: 'La patience', arabic: 'صبر' }
];

// Variables globales du jeu
let currentWord = null;
let currentSlots = [];
let availableLetters = [];
let score = 0;
let level = 1;
let seconds = 0;
let timerInterval = null;
let draggedLetter = null;

// Initialisation du jeu
function startGame() {
    score = 0;
    level = 1;
    seconds = 0;
    updateStats();
    nextWord();
    startTimer();
}

// Charger le mot suivant
function nextWord() {
    closeModal();
    const randomIndex = Math.floor(Math.random() * words.length);
    currentWord = words[randomIndex];
    
    document.getElementById('hint').textContent = currentWord.hint;
    
    currentSlots = Array(currentWord.word.length).fill(null);
    availableLetters = currentWord.word.split('').map((letter, index) => ({
        letter: letter,
        id: index
    }));
    
    shuffle(availableLetters);
    
    renderGame();
    hideFeedback();
}

// Fonction pour mélanger un tableau
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Afficher le jeu
function renderGame() {
    renderSlots();
    renderLetters();
}

// Afficher les emplacements pour les lettres
function renderSlots() {
    const slotsContainer = document.getElementById('wordSlots');
    slotsContainer.innerHTML = '';
    
    currentSlots.forEach((letter, index) => {
        const slot = document.createElement('div');
        slot.className = `drop-slot w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold ${letter ? 'filled bg-green-500 text-white' : 'bg-white bg-opacity-20'}`;
        slot.dataset.index = index;
        
        if (letter) {
            slot.textContent = letter.letter;
        }
        
        slot.addEventListener('dragover', handleDragOver);
        slot.addEventListener('drop', handleDropOnSlot);
        slot.addEventListener('dragleave', handleDragLeave);
        slot.addEventListener('click', () => removeLetterFromSlot(index));
        
        slotsContainer.appendChild(slot);
    });
}

// Afficher les lettres disponibles
function renderLetters() {
    const poolContainer = document.getElementById('lettersPool');
    poolContainer.innerHTML = '';
    
    availableLetters.forEach(letterObj => {
        const tile = document.createElement('div');
        tile.className = 'letter-tile w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center text-2xl font-bold text-white shadow-lg';
        tile.textContent = letterObj.letter;
        tile.draggable = true;
        tile.dataset.id = letterObj.id;
        
        tile.addEventListener('dragstart', handleDragStart);
        tile.addEventListener('dragend', handleDragEnd);
        tile.addEventListener('click', () => addLetterToSlot(letterObj));
        
        poolContainer.appendChild(tile);
    });
}

// Gestion du drag & drop
function handleDragStart(e) {
    const id = parseInt(e.target.dataset.id);
    draggedLetter = availableLetters.find(l => l.id === id);
    e.target.classList.add('dragging');
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDropOnSlot(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    
    const slotIndex = parseInt(e.currentTarget.dataset.index);
    
    if (currentSlots[slotIndex] === null && draggedLetter) {
        currentSlots[slotIndex] = draggedLetter;
        availableLetters = availableLetters.filter(l => l.id !== draggedLetter.id);
        renderGame();
    }
}

// Ajouter une lettre par clic
function addLetterToSlot(letterObj) {
    const emptySlotIndex = currentSlots.findIndex(slot => slot === null);
    if (emptySlotIndex !== -1) {
        currentSlots[emptySlotIndex] = letterObj;
        availableLetters = availableLetters.filter(l => l.id !== letterObj.id);
        renderGame();
    }
}

// Retirer une lettre d'un emplacement
function removeLetterFromSlot(index) {
    if (currentSlots[index] !== null) {
        availableLetters.push(currentSlots[index]);
        currentSlots[index] = null;
        renderGame();
    }
}

// Effacer le mot en cours
function clearWord() {
    availableLetters = currentWord.word.split('').map((letter, index) => ({
        letter: letter,
        id: index
    }));
    shuffle(availableLetters);
    currentSlots = Array(currentWord.word.length).fill(null);
    renderGame();
    hideFeedback();
}

// Vérifier le mot
function checkWord() {
    const userWord = currentSlots.map(slot => slot ? slot.letter : '').join('');
    
    if (userWord.length !== currentWord.word.length) {
        showFeedback('❌ Complétez le mot d\'abord!', 'red');
        return;
    }
    
    if (userWord === currentWord.word) {
        score += 10 * level;
        level++;
        updateStats();
        showSuccessModal();
        createSparkles();
    } else {
        showFeedback('❌ Essayez encore!', 'red');
        setTimeout(() => {
            clearWord();
        }, 1500);
    }
}

// Passer au mot suivant
function skipWord() {
    if (score > 0) score -= 5;
    updateStats();
    nextWord();
}

// Afficher un message de feedback
function showFeedback(message, color) {
    const feedback = document.getElementById('feedback');
    feedback.textContent = message;
    feedback.style.color = color;
    feedback.classList.remove('hidden');
}

function hideFeedback() {
    document.getElementById('feedback').classList.add('hidden');
}

// Modal de succès
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    const modalContent = document.getElementById('modalContent');
    document.getElementById('correctWord').textContent = currentWord.arabic;
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.style.transform = 'scale(1)';
    }, 100);
}

function closeModal() {
    const modal = document.getElementById('successModal');
    const modalContent = document.getElementById('modalContent');
    modalContent.style.transform = 'scale(0)';
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Effet visuel d'étoiles
function createSparkles() {
    const container = document.querySelector('.bg-white.bg-opacity-10');
    for (let i = 0; i < 20; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.style.left = Math.random() * 100 + '%';
        sparkle.style.top = Math.random() * 100 + '%';
        container.appendChild(sparkle);
        
        setTimeout(() => sparkle.remove(), 1000);
    }
}

// Mettre à jour les statistiques
function updateStats() {
    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
}

// Chronomètre
function startTimer() {
    timerInterval = setInterval(() => {
        seconds++;
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        document.getElementById('timer').textContent = `${mins}:${secs}`;
    }, 1000);
}

// Démarrer le jeu au chargement de la page
startGame();


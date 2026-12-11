const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const COLORS = { '♠': 'black', '♣': 'black', '♥': 'red', '♦': 'red' };

let deck = [];
let waste = [];
let foundations = { '♠': [], '♥': [], '♦': [], '♣': [] };
let tableau = [[], [], [], [], [], [], []];
let selected = null; // { source, index, cards, element }

function createDeck() {
    deck = [];
    for (let suit of SUITS) {
        for (let i = 0; i < RANKS.length; i++) {
            deck.push({ suit, rank: RANKS[i], value: i + 1, color: COLORS[suit], faceUp: false });
        }
    }
    // Перемешиваем
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

function dealCards() {
    for (let i = 0; i < 7; i++) {
        for (let j = 0; j <= i; j++) {
            const card = deck.pop();
            if (j === i) card.faceUp = true;
            tableau[i].push(card);
        }
    }
}

function render() {
    // Рендер колоды
    const deckEl = document.getElementById('deck');
    deckEl.innerHTML = deck.length > 0 ? '<div class="card face-down"></div>' : '';
    
    // Рендер сброса
    const wasteEl = document.getElementById('waste');
    wasteEl.innerHTML = '';
    if (waste.length > 0) {
        const card = waste[waste.length - 1];
        wasteEl.appendChild(createCardElement(card, 'waste', waste.length - 1));
    }

    // Рендер баз
    for (let suit of SUITS) {
        const fEl = document.getElementById(`f-${suit === '♥' ? 'hearts' : suit === '♦' ? 'diamonds' : suit === '♣' ? 'clubs' : 'spades'}`);
        fEl.innerHTML = '';
        if (foundations[suit].length > 0) {
            const card = foundations[suit][foundations[suit].length - 1];
            fEl.appendChild(createCardElement(card, 'foundation', foundations[suit].length - 1));
        }
    }

    // Рендер стола
    const tableEl = document.getElementById('tableau');
    tableEl.innerHTML = '';
    tableau.forEach((pile, colIndex) => {
        const colEl = document.createElement('div');
        colEl.className = 'column';
        pile.forEach((card, cardIndex) => {
            const cardEl = createCardElement(card, 'tableau', colIndex, cardIndex);
            cardEl.style.top = `${cardIndex * 25}px`;
            if (cardIndex > 0) cardEl.style.zIndex = cardIndex;
            colEl.appendChild(cardEl);
        });
        tableEl.appendChild(colEl);
    });
}

function createCardElement(card, location, colIndex, cardIndex) {
    const el = document.createElement('div');
    el.className = `card ${card.faceUp ? card.color : 'face-down'}`;
    if (selected && selected.location === location && selected.col === colIndex && selected.index === cardIndex) {
        el.classList.add('selected');
    }
    if (card.faceUp) {
        el.innerHTML = `
            <div class="top-left">${card.rank}${card.suit}</div>
            <div class="bottom-right">${card.rank}${card.suit}</div>
        `;
    }
    
    el.onclick = (e) => {
        e.stopPropagation();
        handleCardClick(card, location, colIndex, cardIndex);
    };
    return el;
}

function handleCardClick(card, location, colIndex, cardIndex) {
    // Если карта рубашкой вверх
    if (!card.faceUp) {
        if (location === 'tableau' && cardIndex === tableau[colIndex].length - 1) {
            card.faceUp = true;
            render();
        }
        return;
    }

    // Если уже что-то выбрано, пытаемся переместить
    if (selected) {
        if (canMove(selected, card, location, colIndex)) {
            moveCards(selected, location, colIndex);
            selected = null;
            render();
            checkWin();
            return;
        } else {
            selected = null; // Снимаем выделение при неудаче
        }
    }

    // Выделяем новую карту
    if (location === 'waste' && cardIndex === waste.length - 1) {
        selected = { location, col: -1, index: cardIndex, cards: [waste.pop()] };
        render();
    } else if (location === 'foundation') {
        selected = { location, col: -1, index: cardIndex, cards: [foundations[card.suit].pop()] };
        render();
    } else if (location === 'tableau') {
        // Можно брать только стопку, начиная с этой карты
        const cards = tableau[colIndex].splice(cardIndex);
        selected = { location, col: colIndex, index: cardIndex, cards };
        render();
    }
}

function canMove(source, targetCard, targetLocation, targetCol) {
    const movingCard = source.cards[0]; // Проверяем верхнюю карту стопки
    
    if (targetLocation === 'foundation') {
        if (source.cards.length > 1) return false; // На базу кладем только по одной
        const suit = targetCard.suit;
        if (movingCard.suit !== suit) return false;
        if (movingCard.value === 1 && foundations[suit].length === 0) return true; // Туз
        return movingCard.value === targetCard.value + 1;
    }
    
    if (targetLocation === 'tableau') {
        if (targetCard === undefined) {
            return movingCard.value === 13; // Только король на пустое место
        }
        return movingCard.color !== targetCard.color && movingCard.value === targetCard.value - 1;
    }
    
    return false;
}

function moveCards(source, targetLocation, targetCol) {
    if (targetLocation === 'foundation') {
        foundations[targetSuit].push(...source.cards);
    } else if (targetLocation === 'tableau') {
        tableau[targetCol].push(...source.cards);
    }
}

// Переопределяем логику клика для баз (упрощенно)
document.getElementById('f-hearts').onclick = () => handleFoundationClick('♥');
document.getElementById('f-diamonds').onclick = () => handleFoundationClick('♦');
document.getElementById('f-clubs').onclick = () => handleFoundationClick('♣');
document.getElementById('f-spades').onclick = () => handleFoundationClick('♠');

function handleFoundationClick(suit) {
    if (selected) {
        if (selected.cards.length === 1 && selected.cards[0].suit === suit) {
            const card = selected.cards[0];
            if ((card.value === 1 && foundations[suit].length === 0) || 
                (card.value === foundations[suit].length + 1)) {
                foundations[suit].push(card);
                selected = null;
                render();
                checkWin();
                return;
            }
        }
        selected = null;
        render();
    }
}

// Клик по пустому месту на столе
document.getElementById('tableau').onclick = (e) => {
    if (selected && e.target.classList.contains('column')) {
        // Логика для перемещения короля на пустую колонку будет добавлена в обертке
    }
};

document.getElementById('deck').onclick = () => {
    if (deck.length === 0) {
        if (waste.length > 0) {
            // Переворачиваем сброс обратно в колоду
            deck = waste.reverse().map(c => ({ ...c, faceUp: false }));
            waste = [];
            render();
        }
    } else {
        const card = deck.pop();
        card.faceUp = true;
        waste.push(card);
        render();
    }
};

function checkWin() {
    const total = Object.values(foundations).reduce((sum, pile) => sum + pile.length, 0);
    if (total === 52) {
        document.getElementById('win-message').classList.add('show');
    }
}

// Инициализация
createDeck();
dealCards();
render();

// Логика управления окном правил
document.addEventListener('DOMContentLoaded', () => {
    const overlay = document.getElementById('solitaire-rules');
    const closeBtn = document.getElementById('close-rules');
    const startBtn = document.getElementById('start-game-btn');
    const helpBtn = document.getElementById('help-btn');

    // Проверяем, играл ли пользователь раньше
    const hasPlayed = localStorage.getItem('solitaire-played');

    // Если зашел впервые — показываем правила сразу
    if (!hasPlayed) {
        overlay.classList.remove('hidden');
    } else {
        overlay.classList.add('hidden');
    }

    function closeModal() {
        overlay.classList.add('hidden');
        localStorage.setItem('solitaire-played', 'true');
    }

    // Закрытие по кнопкам
    closeBtn.addEventListener('click', closeModal);
    startBtn.addEventListener('click', closeModal);

    // Открытие по кнопке "Правила"
    helpBtn.addEventListener('click', () => {
        overlay.classList.remove('hidden');
    });
});

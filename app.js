class FlashcardApp {
    constructor() {
        this.currentDeck = null;
        this.currentCardIndex = 0;
        this.reviewCards = [];
        this.isFlipped = false;
        this.sessionStats = {
            total: 0,
            completed: 0,
            correct: 0
        };

        this.initializeApp();
    }

    initializeApp() {
        this.loadApiKey();
        this.setupEventListeners();
        this.updateDashboard();
        this.loadDecks();
    }

    setupEventListeners() {
        document.getElementById('saveApiKey').addEventListener('click', () => this.saveApiKey());
        document.getElementById('generateCards').addEventListener('click', () => this.generateCards());
        document.getElementById('flipCard').addEventListener('click', () => this.flipCard());
        document.getElementById('prevCard').addEventListener('click', () => this.previousCard());
        document.getElementById('nextCard').addEventListener('click', () => this.nextCard());

        document.querySelectorAll('.assessment-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.assessCard(parseInt(e.target.dataset.rating)));
        });

        document.getElementById('textInput').addEventListener('input', () => this.validateInput());
    }

    loadApiKey() {
        const apiKey = storage.getApiKey();
        if (apiKey) {
            geminiAPI.setApiKey(apiKey);
            document.getElementById('apiKeyInput').value = apiKey;
        }
    }

    saveApiKey() {
        const apiKey = document.getElementById('apiKeyInput').value.trim();
        
        if (!geminiAPI.validateApiKey(apiKey)) {
            this.showError('Please enter a valid Gemini API key');
            return;
        }

        storage.saveApiKey(apiKey);
        geminiAPI.setApiKey(apiKey);
        this.showSuccess('API key saved successfully!');
    }

    validateInput() {
        const textInput = document.getElementById('textInput');
        const generateBtn = document.getElementById('generateCards');
        
        generateBtn.disabled = !textInput.value.trim() || !storage.getApiKey();
    }

    async generateCards() {
        const text = document.getElementById('textInput').value.trim();
        const cardCount = document.getElementById('cardCount').value;
        
        if (!text) {
            this.showError('Please enter some text content');
            return;
        }

        if (!storage.getApiKey()) {
            this.showError('Please enter your Gemini API key first');
            return;
        }

        this.showLoading(true);
        
        try {
            const count = cardCount ? parseInt(cardCount) : null;
            const flashcards = await geminiAPI.generateFlashcards(text, count);
            
            const deckName = this.generateDeckName(text);
            const deck = storage.addDeck({
                name: deckName,
                cards: []
            });

            storage.addCardsToDeck(deck.id, flashcards);
            
            this.updateStats();
            this.loadDecks();
            this.showSuccess(`Generated ${flashcards.length} flashcards successfully!`);
            
            document.getElementById('textInput').value = '';
            document.getElementById('cardCount').value = '';
            
        } catch (error) {
            this.showError(`Failed to generate flashcards: ${error.message}`);
        } finally {
            this.showLoading(false);
        }
    }

    generateDeckName(text) {
        const words = text.split(' ').slice(0, 5);
        const date = new Date().toLocaleDateString();
        return `${words.join(' ')} - ${date}`;
    }

    loadDecks() {
        const decks = storage.getDecks();
        const deckList = document.getElementById('deckList');
        
        if (decks.length === 0) {
            deckList.innerHTML = '<p>No decks created yet. Generate some flashcards to get started!</p>';
            return;
        }

        deckList.innerHTML = decks.map(deck => {
            const dueCards = storage.getCardsDueForReview(deck.id);
            const totalCards = deck.cards.length;
            const masteredCards = deck.cards.filter(card => 
                card.easiness >= 2.5 && card.interval >= 7
            ).length;

            return `
                <div class="deck-card">
                    <h3>${deck.name}</h3>
                    <p>${totalCards} cards • ${masteredCards} mastered • ${dueCards.length} due for review</p>
                    <div class="deck-actions">
                        <button class="deck-btn primary" onclick="app.startReview('${deck.id}')">
                            Review Due (${dueCards.length})
                        </button>
                        <button class="deck-btn" onclick="app.startReviewAll('${deck.id}')" style="background: #38a169; color: white;">
                            Review All (${totalCards})
                        </button>
                        <button class="deck-btn danger" onclick="app.deleteDeck('${deck.id}')">
                            Delete
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    startReview(deckId) {
        const deck = storage.getDeck(deckId);
        if (!deck) return;

        this.currentDeck = deck;
        this.reviewCards = storage.getCardsDueForReview(deckId);
        
        if (this.reviewCards.length === 0) {
            this.showSuccess('No cards due for review! Great job!');
            return;
        }

        this.currentCardIndex = 0;
        this.sessionStats = {
            total: this.reviewCards.length,
            completed: 0,
            correct: 0
        };

        this.showReviewSection();
        this.displayCurrentCard();
        this.updateSessionProgress();
    }

    startReviewAll(deckId) {
        const deck = storage.getDeck(deckId);
        if (!deck) return;

        this.currentDeck = deck;
        this.reviewCards = deck.cards.map(card => ({
            ...card,
            deckId: deck.id,
            deckName: deck.name
        }));
        
        if (this.reviewCards.length === 0) {
            this.showSuccess('No cards in this deck!');
            return;
        }

        this.currentCardIndex = 0;
        this.sessionStats = {
            total: this.reviewCards.length,
            completed: 0,
            correct: 0
        };

        this.showReviewSection();
        this.displayCurrentCard();
        this.updateSessionProgress();
    }

    showReviewSection() {
        document.getElementById('dashboard').style.display = 'none';
        document.getElementById('generationSection').style.display = 'none';
        document.getElementById('reviewSection').style.display = 'block';
    }

    showDashboard() {
        document.getElementById('dashboard').style.display = 'block';
        document.getElementById('generationSection').style.display = 'block';
        document.getElementById('reviewSection').style.display = 'none';
    }

    displayCurrentCard() {
        if (this.currentCardIndex >= this.reviewCards.length) {
            this.completeSession();
            return;
        }

        const card = this.reviewCards[this.currentCardIndex];
        document.getElementById('questionText').textContent = card.question;
        document.getElementById('answerText').textContent = card.answer;
        
        this.isFlipped = false;
        document.getElementById('flashcard').classList.remove('flipped');
        document.getElementById('flipCard').style.display = 'block';
        document.getElementById('assessmentButtons').style.display = 'none';
    }

    flipCard() {
        this.isFlipped = !this.isFlipped;
        document.getElementById('flashcard').classList.toggle('flipped', this.isFlipped);
        
        if (this.isFlipped) {
            document.getElementById('flipCard').style.display = 'none';
            document.getElementById('assessmentButtons').style.display = 'flex';
        }
    }

    assessCard(rating) {
        const card = this.reviewCards[this.currentCardIndex];
        const updatedCard = spacedRepetition.calculateNextReview(card, rating);
        
        storage.updateCard(this.currentDeck.id, card.id, updatedCard);
        
        this.sessionStats.completed++;
        if (rating >= 3) {
            this.sessionStats.correct++;
        }

        const points = gamification.calculatePoints(rating, card.difficulty, storage.getStats().currentStreak);
        this.updatePoints(points);

        this.nextCard();
    }

    nextCard() {
        this.currentCardIndex++;
        this.updateSessionProgress();
        this.displayCurrentCard();
    }

    previousCard() {
        if (this.currentCardIndex > 0) {
            this.currentCardIndex--;
            this.updateSessionProgress();
            this.displayCurrentCard();
        }
    }

    updateSessionProgress() {
        const progress = this.sessionStats.total > 0 
            ? (this.sessionStats.completed / this.sessionStats.total) * 100 
            : 0;

        document.getElementById('sessionProgress').textContent = 
            `${this.sessionStats.completed} / ${this.sessionStats.total}`;
        document.getElementById('sessionProgressFill').style.width = `${progress}%`;
    }

    completeSession() {
        const accuracy = this.sessionStats.total > 0 
            ? Math.round((this.sessionStats.correct / this.sessionStats.completed) * 100) 
            : 0;

        this.updateStats();
        this.showSuccess(`Session completed! Accuracy: ${accuracy}%`);
        this.showDashboard();
    }

    deleteDeck(deckId) {
        if (confirm('Are you sure you want to delete this deck?')) {
            storage.deleteDeck(deckId);
            this.loadDecks();
            this.updateStats();
        }
    }

    updateStats() {
        const stats = storage.updateStats();
        storage.updateStreak();
        const updatedStats = storage.getStats();
        
        gamification.updateProgressBars(updatedStats);
        gamification.updateAchievementList(updatedStats);

        const newAchievements = gamification.checkAchievements(updatedStats);
        if (newAchievements.length > 0) {
            newAchievements.forEach(achievement => {
                gamification.showAchievementNotification(achievement);
            });
            
            updatedStats.achievements = [...(updatedStats.achievements || []), ...newAchievements];
            storage.saveStats(updatedStats);
        }
    }

    updatePoints(points) {
        const stats = storage.getStats();
        stats.points += points;
        storage.saveStats(stats);
        this.updateStats();
    }

    updateDashboard() {
        this.updateStats();
    }

    showLoading(show) {
        document.getElementById('loadingOverlay').style.display = show ? 'flex' : 'none';
    }

    showError(message) {
        this.showMessage(message, 'error');
    }

    showSuccess(message) {
        this.showMessage(message, 'success');
    }

    showMessage(message, type) {
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        messageEl.textContent = message;
        document.body.appendChild(messageEl);

        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.parentNode.removeChild(messageEl);
            }
        }, 3000);
    }
}

const app = new FlashcardApp();

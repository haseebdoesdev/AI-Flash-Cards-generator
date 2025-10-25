class StorageManager {
    constructor() {
        this.storageKey = 'flashcardAppData';
        this.defaultData = {
            decks: [],
            stats: {
                totalCards: 0,
                masteredCards: 0,
                points: 0,
                currentStreak: 0,
                longestStreak: 0,
                lastActiveDate: null,
                achievements: []
            },
            apiKey: null
        };
    }

    getData() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : this.defaultData;
        } catch (error) {
            console.error('Error loading data from localStorage:', error);
            return this.defaultData;
        }
    }

    saveData(data) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving data to localStorage:', error);
            return false;
        }
    }

    getDecks() {
        const data = this.getData();
        return data.decks || [];
    }

    saveDecks(decks) {
        const data = this.getData();
        data.decks = decks;
        return this.saveData(data);
    }

    getStats() {
        const data = this.getData();
        return data.stats || this.defaultData.stats;
    }

    saveStats(stats) {
        const data = this.getData();
        data.stats = stats;
        return this.saveData(data);
    }

    getApiKey() {
        const data = this.getData();
        return data.apiKey;
    }

    saveApiKey(apiKey) {
        const data = this.getData();
        data.apiKey = apiKey;
        return this.saveData(data);
    }

    addDeck(deck) {
        const decks = this.getDecks();
        const newDeck = {
            id: this.generateId(),
            name: deck.name,
            cards: deck.cards || [],
            createdAt: new Date().toISOString(),
            lastReviewed: null
        };
        decks.push(newDeck);
        this.saveDecks(decks);
        return newDeck;
    }

    updateDeck(deckId, updates) {
        const decks = this.getDecks();
        const deckIndex = decks.findIndex(deck => deck.id === deckId);
        if (deckIndex !== -1) {
            decks[deckIndex] = { ...decks[deckIndex], ...updates };
            this.saveDecks(decks);
            return decks[deckIndex];
        }
        return null;
    }

    deleteDeck(deckId) {
        const decks = this.getDecks();
        const filteredDecks = decks.filter(deck => deck.id !== deckId);
        this.saveDecks(filteredDecks);
        return true;
    }

    getDeck(deckId) {
        const decks = this.getDecks();
        return decks.find(deck => deck.id === deckId);
    }

    addCardsToDeck(deckId, cards) {
        const deck = this.getDeck(deckId);
        if (!deck) return null;

        const newCards = cards.map(card => ({
            id: this.generateId(),
            question: card.question,
            answer: card.answer,
            easiness: 2.5,
            interval: 1,
            repetitions: 0,
            nextReview: new Date().toISOString(),
            difficulty: 'medium',
            createdAt: new Date().toISOString(),
            lastReviewed: null,
            reviewCount: 0,
            correctCount: 0
        }));

        deck.cards.push(...newCards);
        this.updateDeck(deckId, { cards: deck.cards });
        return newCards;
    }

    updateCard(deckId, cardId, updates) {
        const deck = this.getDeck(deckId);
        if (!deck) return null;

        const cardIndex = deck.cards.findIndex(card => card.id === cardId);
        if (cardIndex !== -1) {
            deck.cards[cardIndex] = { ...deck.cards[cardIndex], ...updates };
            this.updateDeck(deckId, { cards: deck.cards });
            return deck.cards[cardIndex];
        }
        return null;
    }

    getCardsDueForReview(deckId = null) {
        const decks = deckId ? [this.getDeck(deckId)] : this.getDecks();
        const now = new Date();
        const dueCards = [];

        decks.forEach(deck => {
            if (!deck) return;
            deck.cards.forEach(card => {
                const nextReview = new Date(card.nextReview);
                if (nextReview <= now) {
                    dueCards.push({
                        ...card,
                        deckId: deck.id,
                        deckName: deck.name
                    });
                }
            });
        });

        return dueCards;
    }

    updateStreak() {
        const stats = this.getStats();
        const today = new Date().toDateString();
        const lastActive = stats.lastActiveDate ? new Date(stats.lastActiveDate).toDateString() : null;

        if (lastActive === today) {
            return stats.currentStreak;
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayString = yesterday.toDateString();

        if (lastActive === yesterdayString) {
            stats.currentStreak += 1;
        } else if (lastActive !== today) {
            stats.currentStreak = 1;
        }

        stats.longestStreak = Math.max(stats.longestStreak, stats.currentStreak);
        stats.lastActiveDate = new Date().toISOString();
        this.saveStats(stats);
        return stats.currentStreak;
    }

    updateStats() {
        const decks = this.getDecks();
        const stats = this.getStats();
        
        let totalCards = 0;
        let masteredCards = 0;

        decks.forEach(deck => {
            totalCards += deck.cards.length;
            masteredCards += deck.cards.filter(card => 
                card.easiness >= 2.5 && card.interval >= 7
            ).length;
        });

        stats.totalCards = totalCards;
        stats.masteredCards = masteredCards;
        
        this.saveStats(stats);
        return stats;
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    clearAllData() {
        localStorage.removeItem(this.storageKey);
    }

    exportData() {
        return this.getData();
    }

    importData(data) {
        try {
            if (data && typeof data === 'object') {
                this.saveData(data);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
}

const storage = new StorageManager();


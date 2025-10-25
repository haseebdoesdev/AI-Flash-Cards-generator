class SpacedRepetition {
    constructor() {
        this.minEasiness = 1.3;
        this.maxEasiness = 2.5;
        this.defaultEasiness = 2.5;
    }

    calculateNextReview(card, rating) {
        const now = new Date();
        
        if (rating === 0) {
            card.repetitions = 0;
            card.interval = 1;
            card.easiness = Math.max(this.minEasiness, card.easiness - 0.2);
        } else {
            if (card.repetitions === 0) {
                card.interval = 1;
            } else if (card.repetitions === 1) {
                card.interval = 6;
            } else {
                card.interval = Math.round(card.interval * card.easiness);
            }

            card.repetitions += 1;
            
            const easinessChange = 0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02);
            card.easiness = Math.max(this.minEasiness, card.easiness + easinessChange);
        }

        const nextReview = new Date(now);
        nextReview.setDate(nextReview.getDate() + card.interval);
        card.nextReview = nextReview.toISOString();
        card.lastReviewed = now.toISOString();
        card.reviewCount += 1;

        if (rating >= 3) {
            card.correctCount += 1;
        }

        card.difficulty = this.getDifficultyLevel(card.easiness);

        return card;
    }

    getDifficultyLevel(easiness) {
        if (easiness >= 2.3) return 'easy';
        if (easiness >= 1.8) return 'medium';
        return 'hard';
    }

    getMasteryLevel(card) {
        if (card.easiness >= 2.5 && card.interval >= 7) return 'mastered';
        if (card.easiness >= 2.0 && card.interval >= 3) return 'learning';
        return 'new';
    }

    getCardsByDifficulty(cards) {
        const now = new Date();
        return {
            new: cards.filter(card => card.repetitions === 0),
            learning: cards.filter(card => 
                card.repetitions > 0 && 
                card.easiness < 2.5 && 
                new Date(card.nextReview) <= now
            ),
            mastered: cards.filter(card => 
                card.easiness >= 2.5 && card.interval >= 7
            ),
            due: cards.filter(card => new Date(card.nextReview) <= now)
        };
    }

    getReviewSchedule(card) {
        const now = new Date();
        const nextReview = new Date(card.nextReview);
        const daysUntilReview = Math.ceil((nextReview - now) / (1000 * 60 * 60 * 24));
        
        return {
            isDue: daysUntilReview <= 0,
            daysUntilReview: Math.max(0, daysUntilReview),
            nextReviewDate: nextReview,
            masteryLevel: this.getMasteryLevel(card),
            difficulty: this.getDifficultyLevel(card.easiness)
        };
    }

    calculateSessionStats(cards) {
        const now = new Date();
        const dueCards = cards.filter(card => new Date(card.nextReview) <= now);
        const masteredCards = cards.filter(card => 
            card.easiness >= 2.5 && card.interval >= 7
        );
        
        const totalReviews = cards.reduce((sum, card) => sum + card.reviewCount, 0);
        const correctReviews = cards.reduce((sum, card) => sum + card.correctCount, 0);
        const accuracy = totalReviews > 0 ? (correctReviews / totalReviews) * 100 : 0;

        return {
            totalCards: cards.length,
            dueCards: dueCards.length,
            masteredCards: masteredCards.length,
            accuracy: Math.round(accuracy),
            totalReviews,
            correctReviews
        };
    }

    getOptimalReviewOrder(cards) {
        const now = new Date();
        const dueCards = cards.filter(card => new Date(card.nextReview) <= now);
        
        return dueCards.sort((a, b) => {
            const aOverdue = (now - new Date(a.nextReview)) / (1000 * 60 * 60 * 24);
            const bOverdue = (now - new Date(b.nextReview)) / (1000 * 60 * 60 * 24);
            
            if (aOverdue !== bOverdue) {
                return bOverdue - aOverdue;
            }
            
            return a.easiness - b.easiness;
        });
    }

    shouldShowCard(card) {
        const now = new Date();
        const nextReview = new Date(card.nextReview);
        return nextReview <= now;
    }

    getCardProgress(card) {
        const masteryLevel = this.getMasteryLevel(card);
        const difficulty = this.getDifficultyLevel(card.easiness);
        const schedule = this.getReviewSchedule(card);
        
        let progressPercentage = 0;
        if (masteryLevel === 'mastered') {
            progressPercentage = 100;
        } else if (masteryLevel === 'learning') {
            progressPercentage = Math.min(90, (card.easiness - 1.3) / (2.5 - 1.3) * 100);
        } else {
            progressPercentage = Math.min(30, card.repetitions * 10);
        }

        return {
            masteryLevel,
            difficulty,
            progressPercentage: Math.round(progressPercentage),
            isDue: schedule.isDue,
            daysUntilReview: schedule.daysUntilReview,
            reviewCount: card.reviewCount,
            accuracy: card.reviewCount > 0 ? Math.round((card.correctCount / card.reviewCount) * 100) : 0
        };
    }
}

const spacedRepetition = new SpacedRepetition();


class GamificationSystem {
    constructor() {
        this.achievements = [
            {
                id: 'first_card',
                name: 'First Steps',
                description: 'Create your first flashcard',
                icon: '🎯',
                condition: (stats) => stats.totalCards >= 1,
                points: 10
            },
            {
                id: 'ten_cards',
                name: 'Card Collector',
                description: 'Create 10 flashcards',
                icon: '📚',
                condition: (stats) => stats.totalCards >= 10,
                points: 50
            },
            {
                id: 'fifty_cards',
                name: 'Knowledge Builder',
                description: 'Create 50 flashcards',
                icon: '🏗️',
                condition: (stats) => stats.totalCards >= 50,
                points: 200
            },
            {
                id: 'first_review',
                name: 'Getting Started',
                description: 'Complete your first review session',
                icon: '🚀',
                condition: (stats) => stats.totalReviews >= 1,
                points: 15
            },
            {
                id: 'hundred_reviews',
                name: 'Dedicated Learner',
                description: 'Complete 100 reviews',
                icon: '💪',
                condition: (stats) => stats.totalReviews >= 100,
                points: 100
            },
            {
                id: 'three_day_streak',
                name: 'Consistent',
                description: 'Maintain a 3-day streak',
                icon: '🔥',
                condition: (stats) => stats.currentStreak >= 3,
                points: 75
            },
            {
                id: 'seven_day_streak',
                name: 'Week Warrior',
                description: 'Maintain a 7-day streak',
                icon: '⚡',
                condition: (stats) => stats.currentStreak >= 7,
                points: 200
            },
            {
                id: 'thirty_day_streak',
                name: 'Month Master',
                description: 'Maintain a 30-day streak',
                icon: '👑',
                condition: (stats) => stats.currentStreak >= 30,
                points: 500
            },
            {
                id: 'first_mastery',
                name: 'Mastery Begins',
                description: 'Master your first card',
                icon: '⭐',
                condition: (stats) => stats.masteredCards >= 1,
                points: 25
            },
            {
                id: 'ten_mastered',
                name: 'Knowledge Master',
                description: 'Master 10 cards',
                icon: '🎓',
                condition: (stats) => stats.masteredCards >= 10,
                points: 150
            },
            {
                id: 'fifty_mastered',
                name: 'Expert Learner',
                description: 'Master 50 cards',
                icon: '🧠',
                condition: (stats) => stats.masteredCards >= 50,
                points: 400
            },
            {
                id: 'high_accuracy',
                name: 'Precision Expert',
                description: 'Maintain 90%+ accuracy',
                icon: '🎯',
                condition: (stats) => stats.accuracy >= 90,
                points: 100
            },
            {
                id: 'thousand_points',
                name: 'Point Collector',
                description: 'Earn 1000 points',
                icon: '💰',
                condition: (stats) => stats.points >= 1000,
                points: 0
            },
            {
                id: 'five_thousand_points',
                name: 'Point Master',
                description: 'Earn 5000 points',
                icon: '💎',
                condition: (stats) => stats.points >= 5000,
                points: 0
            }
        ];
    }

    calculatePoints(rating, difficulty, streak = 1) {
        const basePoints = {
            0: 0,
            3: 5,
            4: 10,
            5: 15
        };

        const difficultyMultiplier = {
            'easy': 1.0,
            'medium': 1.2,
            'hard': 1.5
        };

        const streakBonus = Math.min(streak * 0.1, 1.0);
        const basePoint = basePoints[rating] || 0;
        const multiplier = difficultyMultiplier[difficulty] || 1.0;
        
        return Math.round(basePoint * multiplier * (1 + streakBonus));
    }

    updateStats(stats, action, data = {}) {
        const updatedStats = { ...stats };

        switch (action) {
            case 'card_created':
                updatedStats.totalCards += 1;
                break;
            case 'card_mastered':
                updatedStats.masteredCards += 1;
                break;
            case 'review_completed':
                updatedStats.totalReviews = (updatedStats.totalReviews || 0) + 1;
                if (data.correct) {
                    updatedStats.correctReviews = (updatedStats.correctReviews || 0) + 1;
                }
                break;
            case 'points_earned':
                updatedStats.points += data.points;
                break;
            case 'streak_updated':
                updatedStats.currentStreak = data.streak;
                updatedStats.longestStreak = Math.max(updatedStats.longestStreak || 0, data.streak);
                break;
        }

        updatedStats.accuracy = this.calculateAccuracy(updatedStats);
        return updatedStats;
    }

    calculateAccuracy(stats) {
        if (!stats.totalReviews || stats.totalReviews === 0) return 0;
        return Math.round((stats.correctReviews / stats.totalReviews) * 100);
    }

    checkAchievements(stats) {
        const currentAchievements = stats.achievements || [];
        const newAchievements = [];

        this.achievements.forEach(achievement => {
            const hasAchievement = currentAchievements.some(a => a.id === achievement.id);
            
            if (!hasAchievement && achievement.condition(stats)) {
                newAchievements.push({
                    ...achievement,
                    unlockedAt: new Date().toISOString()
                });
            }
        });

        return newAchievements;
    }

    getProgressToNextAchievement(stats) {
        const currentAchievements = stats.achievements || [];
        const availableAchievements = this.achievements.filter(achievement => 
            !currentAchievements.some(a => a.id === achievement.id)
        );

        if (availableAchievements.length === 0) {
            return null;
        }

        const nextAchievement = availableAchievements[0];
        let progress = 0;
        let maxValue = 1;

        switch (nextAchievement.id) {
            case 'ten_cards':
                progress = Math.min(stats.totalCards, 10);
                maxValue = 10;
                break;
            case 'fifty_cards':
                progress = Math.min(stats.totalCards, 50);
                maxValue = 50;
                break;
            case 'hundred_reviews':
                progress = Math.min(stats.totalReviews || 0, 100);
                maxValue = 100;
                break;
            case 'three_day_streak':
                progress = Math.min(stats.currentStreak, 3);
                maxValue = 3;
                break;
            case 'seven_day_streak':
                progress = Math.min(stats.currentStreak, 7);
                maxValue = 7;
                break;
            case 'thirty_day_streak':
                progress = Math.min(stats.currentStreak, 30);
                maxValue = 30;
                break;
            case 'ten_mastered':
                progress = Math.min(stats.masteredCards, 10);
                maxValue = 10;
                break;
            case 'fifty_mastered':
                progress = Math.min(stats.masteredCards, 50);
                maxValue = 50;
                break;
            default:
                return null;
        }

        return {
            achievement: nextAchievement,
            progress,
            maxValue,
            percentage: Math.round((progress / maxValue) * 100)
        };
    }

    getLevelFromPoints(points) {
        const levels = [
            { level: 1, points: 0, name: 'Beginner' },
            { level: 2, points: 100, name: 'Learner' },
            { level: 3, points: 300, name: 'Student' },
            { level: 4, points: 600, name: 'Scholar' },
            { level: 5, points: 1000, name: 'Expert' },
            { level: 6, points: 1500, name: 'Master' },
            { level: 7, points: 2200, name: 'Guru' },
            { level: 8, points: 3000, name: 'Sage' },
            { level: 9, points: 4000, name: 'Genius' },
            { level: 10, points: 5000, name: 'Legend' }
        ];

        for (let i = levels.length - 1; i >= 0; i--) {
            if (points >= levels[i].points) {
                return levels[i];
            }
        }

        return levels[0];
    }

    getNextLevel(points) {
        const levels = [
            { level: 1, points: 0, name: 'Beginner' },
            { level: 2, points: 100, name: 'Learner' },
            { level: 3, points: 300, name: 'Student' },
            { level: 4, points: 600, name: 'Scholar' },
            { level: 5, points: 1000, name: 'Expert' },
            { level: 6, points: 1500, name: 'Master' },
            { level: 7, points: 2200, name: 'Guru' },
            { level: 8, points: 3000, name: 'Sage' },
            { level: 9, points: 4000, name: 'Genius' },
            { level: 10, points: 5000, name: 'Legend' }
        ];

        const currentLevel = this.getLevelFromPoints(points);
        const currentIndex = levels.findIndex(l => l.level === currentLevel.level);
        
        if (currentIndex < levels.length - 1) {
            return levels[currentIndex + 1];
        }

        return null;
    }

    getProgressToNextLevel(points) {
        const currentLevel = this.getLevelFromPoints(points);
        const nextLevel = this.getNextLevel(points);

        if (!nextLevel) {
            return {
                currentLevel,
                nextLevel: null,
                progress: 100,
                pointsNeeded: 0,
                percentage: 100
            };
        }

        const pointsInCurrentLevel = points - currentLevel.points;
        const pointsNeededForNext = nextLevel.points - currentLevel.points;
        const percentage = Math.round((pointsInCurrentLevel / pointsNeededForNext) * 100);

        return {
            currentLevel,
            nextLevel,
            progress: pointsInCurrentLevel,
            pointsNeeded: pointsNeededForNext,
            percentage: Math.min(percentage, 100)
        };
    }

    showAchievementNotification(achievement) {
        const notification = document.getElementById('achievementNotification');
        const text = notification.querySelector('.achievement-text');
        
        text.textContent = `${achievement.name}: ${achievement.description}`;
        notification.style.display = 'block';
        
        setTimeout(() => {
            notification.style.display = 'none';
        }, 5000);
    }

    updateProgressBars(stats) {
        const totalCardsEl = document.getElementById('totalCards');
        const masteredCardsEl = document.getElementById('masteredCards');
        const pointsEl = document.getElementById('points');
        const streakEl = document.getElementById('streak');
        const overallProgressEl = document.getElementById('overallProgress');
        const progressTextEl = document.getElementById('progressText');

        if (totalCardsEl) totalCardsEl.textContent = stats.totalCards || 0;
        if (masteredCardsEl) masteredCardsEl.textContent = stats.masteredCards || 0;
        if (pointsEl) pointsEl.textContent = stats.points || 0;
        if (streakEl) streakEl.textContent = `${stats.currentStreak || 0} days`;

        const masteryPercentage = stats.totalCards > 0 
            ? Math.round((stats.masteredCards / stats.totalCards) * 100) 
            : 0;

        if (overallProgressEl) {
            overallProgressEl.style.width = `${masteryPercentage}%`;
        }
        if (progressTextEl) {
            progressTextEl.textContent = `${masteryPercentage}%`;
        }
    }

    updateAchievementList(stats) {
        const achievementList = document.getElementById('achievementList');
        if (!achievementList) return;

        const currentAchievements = stats.achievements || [];
        achievementList.innerHTML = '';

        currentAchievements.forEach(achievement => {
            const achievementEl = document.createElement('div');
            achievementEl.className = 'achievement';
            achievementEl.innerHTML = `
                <span class="achievement-icon">${achievement.icon}</span>
                <span class="achievement-name">${achievement.name}</span>
            `;
            achievementList.appendChild(achievementEl);
        });

        const nextAchievement = this.getProgressToNextAchievement(stats);
        if (nextAchievement) {
            const progressEl = document.createElement('div');
            progressEl.className = 'achievement-progress';
            progressEl.innerHTML = `
                <div class="progress-info">
                    <span>Next: ${nextAchievement.achievement.name}</span>
                    <span>${nextAchievement.progress}/${nextAchievement.maxValue}</span>
                </div>
                <div class="progress-bar-small">
                    <div class="progress-fill-small" style="width: ${nextAchievement.percentage}%"></div>
                </div>
            `;
            achievementList.appendChild(progressEl);
        }
    }
}

const gamification = new GamificationSystem();


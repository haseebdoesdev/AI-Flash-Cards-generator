# 🧠 AI Flashcard Generator

A beautiful, gamified flashcard web application powered by Google's Gemini 2.5 Flash AI model. Generate flashcards from any text content and master your learning with spaced repetition.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Gemini AI](https://img.shields.io/badge/Gemini_2.5_Flash-4285F4?style=flat&logo=google&logoColor=white)

## ✨ Features

### 🤖 AI-Powered Generation
- Generate flashcards from any text using **Gemini 2.5 Flash**
- Automatic or manual card count selection
- Smart question-answer pair generation
- Structured JSON output for reliability

### 🎮 Gamification System
- **Points System**: Earn points based on performance and difficulty
- **Streak Counter**: Track consecutive days of practice
- **14 Achievements**: Unlock badges for milestones
- **Level System**: Progress from Beginner to Legend (10 levels)
- **Progress Bars**: Visual tracking of your mastery

### 🧠 Spaced Repetition (SM-2 Algorithm)
- Optimal review scheduling based on performance
- Cards appear when you need to review them
- Difficulty tracking (easy/medium/hard)
- Mastery level calculation
- Review due cards or practice all cards anytime

### 💾 Session Persistence
- All data stored in browser localStorage
- No backend required - works offline
- Persistent stats and progress
- Multiple deck management

### 🎨 Beautiful UI/UX
- Modern gradient design with glassmorphism
- Smooth card flip animations
- Responsive design for mobile and desktop
- Color-coded difficulty levels
- Achievement notifications

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### Installation

1. **Clone or download this repository**
   ```bash
   git clone https://github.com/yourusername/ai-flashcard-generator.git
   cd ai-flashcard-generator
   ```

2. **Open the application**
   - Simply open `index.html` in your web browser
   - No build process or server required!

3. **Enter your Gemini API key**
   - Get your free API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Enter it in the header and click "Save"
   - Your key is stored securely in your browser's localStorage

## 📖 How to Use

### 1. Generate Flashcards

1. Enter your Gemini API key in the header
2. Paste your study material in the text area
3. (Optional) Specify the number of flashcards you want
4. Click "Generate Flashcards"
5. Wait for the AI to create your cards

### 2. Review Your Cards

**Two Review Modes:**

- **Review Due**: Practice only cards scheduled for review (spaced repetition)
- **Review All**: Practice all cards in the deck regardless of schedule

### 3. Self-Assessment

After revealing the answer, rate yourself honestly:

- **Again**: You didn't remember → Card resets, appears soon
- **Hard**: Difficult to recall → Shorter interval
- **Good**: Remembered correctly → Normal progression
- **Easy**: Very easy to recall → Longer interval

### 4. Track Your Progress

- **Dashboard**: View total cards, mastered cards, points, and streak
- **Progress Bar**: See your overall mastery percentage
- **Achievements**: Unlock badges as you learn
- **Streak**: Practice daily to build your streak

## 🎯 How Mastery Works

A card reaches **mastery** when:
- **Easiness Factor** ≥ 2.5 (consistent good performance)
- **Interval** ≥ 7 days (you can remember it for a week)

**Learning Progression:**
1. **New Card**: Review immediately
2. **Learning**: 1 day → 6 days → longer intervals
3. **Mastered**: 7+ days between reviews

The SM-2 spaced repetition algorithm optimizes your learning by showing cards when you're about to forget them.

## 🏆 Achievements

Unlock 14 achievements including:

- 🎯 **First Steps**: Create your first flashcard
- 📚 **Card Collector**: Create 10 flashcards
- 🔥 **Consistent**: Maintain a 3-day streak
- ⚡ **Week Warrior**: Maintain a 7-day streak
- 👑 **Month Master**: Maintain a 30-day streak
- 🎓 **Knowledge Master**: Master 10 cards
- 🧠 **Expert Learner**: Master 50 cards
- And more!

## 📁 Project Structure

```
ai-flashcard-generator/
├── index.html              # Main HTML structure
├── styles.css              # Styling and animations
├── app.js                  # Main application logic
├── storage.js              # localStorage management
├── spaced-repetition.js    # SM-2 algorithm
├── gamification.js         # Points, streaks, achievements
├── gemini-api.js           # Gemini API integration
└── README.md               # Documentation
```

## 🛠️ Technical Details

### Technologies Used

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **AI Model**: Google Gemini 2.5 Flash (`models/gemini-2.0-flash`)
- **Storage**: Browser localStorage API
- **Algorithm**: SM-2 Spaced Repetition

### Key Features Implementation

- **Spaced Repetition**: SM-2 algorithm with easiness factor tracking
- **Gamification**: Point calculation based on difficulty and streak
- **Data Persistence**: Automatic localStorage sync
- **Responsive Design**: Mobile-first CSS with flexbox and grid
- **Animations**: CSS transitions and keyframe animations

## 🔒 Privacy & Security

- **No Backend**: All data stays on your device
- **API Key**: Stored only in your browser's localStorage
- **Offline Capable**: Review cards without internet (after generation)
- **No Tracking**: No analytics or third-party services

## 🎨 Customization

You can easily customize the app by editing:

- `styles.css`: Change colors, gradients, and animations
- `gamification.js`: Modify point values and achievements
- `spaced-repetition.js`: Adjust SM-2 algorithm parameters

## 🐛 Troubleshooting

### Cards not generating?
- Check that your API key is valid
- Ensure you have internet connection
- Verify the text input is not empty

### Cards not appearing for review?
- Use "Review All" to practice all cards
- "Review Due" only shows cards scheduled for today
- This is intentional - spaced repetition schedules cards optimally

### Lost your data?
- Data is stored in localStorage
- Clearing browser data will delete your cards
- Consider exporting your data regularly (feature coming soon)

## 🚀 Future Enhancements

- [ ] Data export/import functionality
- [ ] Multiple study modes (matching, multiple choice)
- [ ] Audio pronunciation for language learning
- [ ] Image support in flashcards
- [ ] Shared decks and collaboration
- [ ] Statistics and analytics dashboard
- [ ] Dark mode toggle

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 💬 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section
2. Open an issue on GitHub
3. Review the [Gemini API documentation](https://ai.google.dev/gemini-api/docs)

## 🌟 Acknowledgments

- Built with [Google Gemini 2.5 Flash](https://ai.google.dev/gemini-api/docs/models/gemini)
- Spaced repetition based on the SM-2 algorithm
- Inspired by Anki and other spaced repetition systems

---

**Made with ❤️ and AI**

Start learning smarter, not harder! 🚀

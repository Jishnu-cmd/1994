class CodeMethLabQuiz {
    constructor() {
        this.currentRound = 0;
        this.currentQuestion = 0;
        this.score = 0;
        this.roundScores = [];
        this.startTime = null;
    this.timeRemaining = 30 * 60; // 30 minutes in seconds
        this.timerInterval = null;
        this.answersGiven = 0;
        this.maxMistakes = Infinity;
        this.maxMistakes = 10;
        this.totalQuestions = gameData.rounds.reduce((sum, round) => sum + round.questionsCount, 0);
        
        this.initializeElements();
        this.attachEventListeners();
        this.initializeRoundScores();
        this.createPeriodicTable();
    }
    
    initializeElements() {
        // Screen elements
        this.startScreen = document.getElementById('startScreen');
        this.roundTransition = document.getElementById('roundTransition');
        this.quizScreen = document.getElementById('quizScreen');
        this.resultsScreen = document.getElementById('resultsScreen');
        
        // Timer elements
        this.timeLeftElement = document.getElementById('timeLeft');
        this.timerCircle = document.getElementById('timerCircle');
        
        // Score elements
        this.currentScoreElement = document.getElementById('currentScore');
        
        // Round transition elements
        this.roundNumberElement = document.getElementById('roundNumber');
        this.roundSymbolElement = document.getElementById('roundSymbol');
        this.roundNameElement = document.getElementById('roundName');
        this.roundTitleElement = document.getElementById('roundTitle');
        this.roundDescriptionElement = document.getElementById('roundDescription');
        this.roundQuestionsElement = document.getElementById('roundQuestions');
        this.roundPointsElement = document.getElementById('roundPoints');
        this.roundTimeElement = document.getElementById('roundTime');
        
        // Quiz elements
        this.currentRoundNameElement = document.getElementById('currentRoundName');
        this.questionProgressElement = document.getElementById('questionProgress');
        this.questionTextElement = document.getElementById('questionText');
        this.multipleChoiceElement = document.getElementById('multipleChoice');
        this.textInputElement = document.getElementById('textInput');
        this.codeDisplayElement = document.getElementById('codeDisplay');
        this.answerInputElement = document.getElementById('answerInput');
        this.progressFillElement = document.getElementById('progressFill');
        
        // Audio elements
        this.correctSound = document.getElementById('correctSound');
        this.wrongSound = document.getElementById('wrongSound');
    }
    
    attachEventListeners() {
        document.getElementById('startBtn').addEventListener('click', () => this.startQuiz());
        document.getElementById('roundStartBtn').addEventListener('click', () => this.startCurrentRound());
        document.getElementById('submitAnswer').addEventListener('click', () => this.submitTextAnswer());
        // Play Again button removed
        
        // Multiple choice options
        this.multipleChoiceElement.addEventListener('click', (e) => {
            if (e.target.classList.contains('option-btn')) {
                this.selectOption(e.target);
            }
        });
        
        // Enter key for text input
        this.answerInputElement.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.submitTextAnswer();
            }
        });
    }
    
    initializeRoundScores() {
        this.roundScores = gameData.rounds.map(() => ({ score: 0, maxScore: 0, questionsAnswered: 0 }));
        gameData.rounds.forEach((round, index) => {
            this.roundScores[index].maxScore = round.questionsCount * round.pointsPerQuestion;
        });
    }
    
    startQuiz() {
        this.startTime = Date.now();
        this.currentRound = 0;
        this.showRoundTransition();
        this.startTimer();
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimerDisplay();
            
            if (this.timeRemaining <= 0) {
                this.endQuiz();
            }
        }, 1000);
    }
    
    updateTimerDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        this.timeLeftElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        // Update circular progress
    const totalTime = 30 * 60;
        const progress = (totalTime - this.timeRemaining) / totalTime;
        const circumference = 2 * Math.PI * 25;
        const offset = circumference * progress;
        this.timerCircle.style.strokeDashoffset = offset;
        
        // Change color based on remaining time
        if (this.timeRemaining <= 300) { // Last 5 minutes
            this.timerCircle.style.stroke = '#ff6b35';
        } else if (this.timeRemaining <= 600) { // Last 10 minutes
            this.timerCircle.style.stroke = '#ffaa00';
        }
    }
    
    showScreen(screenElement) {
        document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
        screenElement.classList.add('active');
    }
    
    showRoundTransition() {
        const round = gameData.rounds[this.currentRound];
        
        this.roundNumberElement.textContent = round.id;
        this.roundSymbolElement.textContent = round.symbol;
        this.roundNameElement.textContent = round.characterName;
        this.roundTitleElement.textContent = round.name;
        this.roundDescriptionElement.textContent = round.description;
        this.roundQuestionsElement.textContent = round.questionsCount;
        this.roundPointsElement.textContent = round.pointsPerQuestion;
        this.roundTimeElement.textContent = round.timeLimit + ' min';
        
        this.showScreen(this.roundTransition);
    }
    
    startCurrentRound() {
        this.currentQuestion = 0;
        this.showScreen(this.quizScreen);
        this.displayQuestion();
        this.updateRoundProgress();
    }
    
    displayQuestion() {
        const round = gameData.rounds[this.currentRound];
        const question = round.questions[this.currentQuestion];
        
        this.currentRoundNameElement.textContent = `Round ${round.id}: ${round.name}`;
        this.questionProgressElement.textContent = `${this.currentQuestion + 1} / ${round.questionsCount}`;
        this.questionTextElement.textContent = question.question;
        
        // Hide all input types
        this.multipleChoiceElement.classList.add('hidden');
        this.textInputElement.classList.add('hidden');
        this.codeDisplayElement.classList.add('hidden');
        
        // Show appropriate input type
        if (question.type === 'multiple' || question.type === 'code') {
            this.displayMultipleChoice(question);
        } else if (question.type === 'input') {
            this.displayTextInput();
        }
        
        // Show code snippet if it's a code question
        if (question.type === 'code') {
            document.getElementById('codeSnippet').textContent = question.code;
            this.codeDisplayElement.classList.remove('hidden');
        }

            // Remove focus from all buttons to prevent accidental double-clicks
            if (document.activeElement && document.activeElement.blur) {
                document.activeElement.blur();
            }
    }
    
    displayMultipleChoice(question) {
        this.multipleChoiceElement.classList.remove('hidden');
        const options = this.multipleChoiceElement.querySelectorAll('.option-btn');
        
        options.forEach((option, index) => {
            if (index < question.options.length) {
                option.style.display = 'flex';
                option.querySelector('.option-text').textContent = question.options[index];
                option.classList.remove('selected', 'correct', 'incorrect');
                option.dataset.index = index;
            } else {
                option.style.display = 'none';
            }
        });
    }
    
    displayTextInput() {
        this.textInputElement.classList.remove('hidden');
        this.answerInputElement.value = '';
        this.answerInputElement.focus();
    }
    
    selectOption(optionElement) {
        // Remove previous selections
        this.multipleChoiceElement.querySelectorAll('.option-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Select current option
        optionElement.classList.add('selected');
        
        // Auto-submit instantly
        this.submitMultipleChoice(parseInt(optionElement.dataset.index));
    }
    
    submitMultipleChoice(selectedIndex) {
        const round = gameData.rounds[this.currentRound];
        const question = round.questions[this.currentQuestion];
        const isCorrect = selectedIndex === question.correct;
        
        this.processAnswer(isCorrect, round.pointsPerQuestion);
            // Only show feedback for incorrect answers
            if (!isCorrect) {
                this.showAnswerFeedback(selectedIndex, question.correct);
                // Reset the question after showing feedback (faster)
                setTimeout(() => {
                    this.resetCurrentQuestion();
                }, 500);
            } else {
                this.nextQuestion();
            }
    }
    
    submitTextAnswer() {
        const answer = this.answerInputElement.value.trim();
        if (!answer) return;
        
        const round = gameData.rounds[this.currentRound];
        const question = round.questions[this.currentQuestion];
        const isCorrect = answer.toLowerCase() === question.correct.toLowerCase();
        
        this.processAnswer(isCorrect, round.pointsPerQuestion);
        
        // Show feedback
        this.answerInputElement.style.borderColor = isCorrect ? '#00ff00' : '#ff0000';
        this.answerInputElement.style.backgroundColor = isCorrect ? 'rgba(0, 255, 0, 0.1)' : 'rgba(255, 0, 0, 0.1)';
        
            if (isCorrect) {
                this.nextQuestion();
            } else {
                // Reset the question after showing feedback (faster)
                setTimeout(() => {
                    this.resetCurrentQuestion();
                }, 500);
            }
    }
    
    resetCurrentQuestion() {
        // Reset multiple choice options
        this.multipleChoiceElement.querySelectorAll('.option-btn').forEach(btn => {
            btn.classList.remove('selected', 'correct', 'incorrect');
        });
        
        // Reset text input
        this.answerInputElement.value = '';
        this.answerInputElement.style.borderColor = '#333';
        this.answerInputElement.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
        
        // Re-focus text input if it's visible
        if (!this.textInputElement.classList.contains('hidden')) {
            this.answerInputElement.focus();
        }
    }
    
    showAnswerFeedback(selectedIndex, correctIndex) {
        // Only highlight the selected option as incorrect, do not show or mark the correct answer at all
        const options = this.multipleChoiceElement.querySelectorAll('.option-btn');
        options.forEach((option, index) => {
            option.classList.remove('correct');
            if (index === selectedIndex && selectedIndex !== correctIndex) {
                option.classList.add('incorrect');
            } else {
                option.classList.remove('incorrect');
            }
        });
    }
    
    processAnswer(isCorrect, points) {
        // Only count correct answers for progression
        if (isCorrect) {
            this.answersGiven++;
            this.score += points;
            this.roundScores[this.currentRound].score += points;
            this.roundScores[this.currentRound].questionsAnswered++;
            this.playSound(this.correctSound);
            this.showQuote(gameData.quotes.correct);
        } else {
            this.mistakes++;
            this.playSound(this.wrongSound);
            this.showQuote(gameData.quotes.incorrect);
            
            // Check if player has reached maximum mistakes
            if (this.mistakes >= this.maxMistakes) {
                this.endQuizDueToMistakes();
                return;
            }
            // Reduce time by 30 seconds for each mistake
            this.timeRemaining = Math.max(0, this.timeRemaining - 30);
            this.updateTimerDisplay();
        }
        
        this.updateScore();
        this.updateMistakesDisplay();
    }
    
    playSound(audio) {
        try {
            audio.currentTime = 0;
            audio.play().catch(e => console.log('Audio play failed:', e));
        } catch (e) {
            console.log('Audio not supported');
        }
    }
    
    showQuote(quotes) {
        const quote = quotes[Math.floor(Math.random() * quotes.length)];
        // You could implement a quote display overlay here
        console.log('Quote:', quote);
    }
    
    updateScore() {
        this.currentScoreElement.textContent = this.score;
    }
    
    updateMistakesDisplay() {
        if (this.mistakesElement) {
            this.mistakesElement.textContent = this.mistakes;
        }
        if (this.maxMistakesElement) {
            this.maxMistakesElement.textContent = this.maxMistakes;
        }
    }
    
    updateRoundProgress() {
        const round = gameData.rounds[this.currentRound];
        const progress = ((this.currentQuestion + 1) / round.questionsCount) * 100;
        this.progressFillElement.style.width = progress + '%';
    }
    
    nextQuestion() {
        const round = gameData.rounds[this.currentRound];
        
        if (this.currentQuestion < round.questionsCount - 1) {
            this.currentQuestion++;
            this.displayQuestion();
            this.updateRoundProgress();
                // Scroll to top for mobile users
                window.scrollTo({ top: 0, behavior: 'instant' });
        } else {
            this.nextRound();
        }
    }
    
    nextRound() {
        if (this.currentRound < gameData.rounds.length - 1) {
            this.currentRound++;
            this.showRoundTransition();
        } else {
            this.endQuiz();
        }
    }
    
    endQuiz() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        const completionTime = this.startTime ? Date.now() - this.startTime : 0;
        this.showResults(completionTime);
    }
    
    endQuizDueToMistakes() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        const completionTime = this.startTime ? Date.now() - this.startTime : 0;
        this.showResults(completionTime, true);
    }
    
    showResults(completionTime, endedByMistakes = false) {
        const maxScore = gameData.rounds.reduce((sum, round) => sum + (round.questionsCount * round.pointsPerQuestion), 0);
        const completionMinutes = Math.floor(completionTime / 60000);
        const completionSeconds = Math.floor((completionTime % 60000) / 1000);
        const accuracy = Math.round((this.score / maxScore) * 100);
        
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('completionTime').textContent = `${completionMinutes}:${completionSeconds.toString().padStart(2, '0')}`;
        document.getElementById('accuracy').textContent = accuracy + '%';
        
        // Show round breakdown
        const roundScoresElement = document.getElementById('roundScores');
        roundScoresElement.innerHTML = '';
        
        this.roundScores.forEach((roundScore, index) => {
            const round = gameData.rounds[index];
            const scoreItem = document.createElement('div');
            scoreItem.className = 'round-score-item';
            if (roundScore.score === roundScore.maxScore) {
                scoreItem.classList.add('perfect');
            }
            
            scoreItem.innerHTML = `
                <span class="round-name">${round.name}</span>
                <span class="round-score">${roundScore.score} / ${roundScore.maxScore}</span>
            `;
            
            roundScoresElement.appendChild(scoreItem);
        });
        
        // Show completion message
        let message;
        if (endedByMistakes) {
            message = `You've made ${this.maxMistakes} mistakes. Game Over! "I am not in danger, I AM the danger!"`;
        } else {
            message = gameData.getCompletionMessage(this.score, maxScore);
        }
        document.getElementById('finalMessage').textContent = message;
        
        // Update feedback button href with score
        const feedbackBtn = document.getElementById('feedbackBtn');
        if (feedbackBtn) {
            const entryId = 'entry.554572138';
            const formUrl = `https://docs.google.com/forms/d/e/1FAIpQLSdXDAbEN3PE9x8s5ZHfeAVBha9rVkJA7NR8hwFPqw4cogzNEA/viewform?usp=pp_url&${entryId}=${this.score}`;
            feedbackBtn.href = formUrl;
        }

        this.showScreen(this.resultsScreen);
    }
    
    resetQuiz() {
        this.currentRound = 0;
        this.currentQuestion = 0;
        this.score = 0;
        this.timeRemaining = 45 * 60;
        this.startTime = null;
        this.answersGiven = 0;
        this.mistakes = 0;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        this.initializeRoundScores();
        this.updateScore();
        this.updateMistakesDisplay();
        this.showScreen(this.startScreen);
        
        // Reset timer circle
        this.timerCircle.style.strokeDashoffset = '0';
        this.timerCircle.style.stroke = '#00ff41';
        this.timeLeftElement.textContent = '45:00';
    }
    
    createPeriodicTable() {
            const periodicTable = document.getElementById('periodicTable');
            // Limit to 60 elements for performance
            const breakingBadElements = [
                { symbol: 'W', name: 'Walter', number: 74 },
                { symbol: 'J', name: 'Jesse', number: 1 },
                { symbol: 'S', name: 'Saul', number: 16 },
                { symbol: 'H', name: 'Hank', number: 1 },
                { symbol: 'He', name: 'Heisenberg', number: 2 },
                { symbol: 'Br', name: 'Breaking', number: 35 },
                { symbol: 'Ba', name: 'Bad', number: 56 }
            ];
            const standardElements = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'];
            for (let i = 0; i < 60; i++) {
                const element = document.createElement('div');
                element.className = 'periodic-element';
                // Only animate every 3rd element
                if (i % 3 === 0) {
                    element.style.setProperty('--delay', `${Math.random() * 2}s`);
                }
                if (i < breakingBadElements.length) {
                    const bbElement = breakingBadElements[i];
                    element.classList.add('breaking-bad');
                    element.innerHTML = `
                        <div class="atomic-number">${bbElement.number}</div>
                        <div class="symbol">${bbElement.symbol}</div>
                        <div class="name">${bbElement.name}</div>
                    `;
                } else {
                    const randomElement = standardElements[Math.floor(Math.random() * standardElements.length)];
                    const atomicNumber = Math.floor(Math.random() * 18) + 1;
                    element.innerHTML = `
                        <div class="atomic-number">${atomicNumber}</div>
                        <div class="symbol">${randomElement}</div>
                        <div class="name">${randomElement.toLowerCase()}</div>
                    `;
                }
                periodicTable.appendChild(element);
            }
    }
}

// Initialize the quiz when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new CodeMethLabQuiz();
});
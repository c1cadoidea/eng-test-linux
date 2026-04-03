/**
 * Linux English Learning Test - Complete Application
 * Architecture: Single-page, sticky layout, hidden answer keys
 * Security: All answer validation happens in scoped JS, never exposed in HTML/DOM
 */

// ============================================
// SCOPED ANSWER KEYS (COMPLETELY HIDDEN)
// ============================================
// These keys are ONLY accessible within this scope
// They are NEVER rendered in HTML and have NO data-* attributes
const answerKeys = (() => {
    return Object.freeze({
        // Task 1: Matching (Questions 1-6)
        1: 'G',   // The Android Revolution → "to run operating systems on portable communication devices"
        2: 'B',   // Powering the World's Data → "to manage massive data storage and cloud systems"
        3: 'H',   // Space Exploration → "to perform scientific missions in extreme conditions"
        4: 'D',   // The Invisible Housekeeper → "to control everyday household appliances"
        5: 'F',   // Financial Stability → "to process rapid and precise economic transactions"
        6: 'C',   // Cybersecurity and Privacy → "to verify software for hidden threats and vulnerabilities"

        // Task 2: Multiple Choice (Questions 7-11)
        7: 'C',   // "He initially considered it to be a simple personal hobby."
        8: 'D',   // "Code was kept hidden from the public to increase profits."
        9: 'B',   // "Collaboration and public access lead to better software."
        10: 'A',  // "A global community constantly checks the code for errors."
        11: 'C',  // "It prevents single entities from controlling global technology."

        // Task 3: Vocabulary (Questions 12-21)
        12: 'A',  // "The success of Linux is largely [due] to..."
        13: 'B',  // "Linux can be [modified] to run on almost any processor."
        14: 'C',  // "This flexibility has made it the [obvious] choice..."
        15: 'A',  // "When companies like Google and Facebook began to [expand]..."
        16: 'B',  // "Without [excessive] costs."
        17: 'C',  // "Open source provided the perfect [solution]."
        18: 'A',  // "Developers could [pour] their resources..."
        19: 'B',  // "This [collaborative] approach led to innovation..."
        20: 'A',  // "Linux [remains] at the forefront of innovation."
        21: 'A',  // "It is an [essential] tool..."

        // Task 4: Grammar (Questions 22-30)
        22: 'B',  // "In 2005, Linus Torvalds [realized]..."
        23: 'B',  // "He decided [to write] a new system..."
        24: 'A',  // "A tool that [is used] today..."
        25: 'C',  // "Since its release, Git [has revolutionized]..."
        26: 'C',  // "If Linus Torvalds [had not decided]..."
        27: 'A',  // "Today, we [benefit] from his vision..."
        28: 'A',  // "It is [easy] to forget..."
        29: 'D',  // "As technology [continues] to advance..."
        30: 'B'   // "Principles will remain [more important] than ever."
    });
})();

// ============================================
// QUIZ APPLICATION CLASS
// ============================================

class QuizApp {
    constructor() {
        this.userAnswers = {};
        this.isResultsChecked = false;
        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        this.setupEventListeners();
        this.setupInputTracking();
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        const checkButton = document.getElementById('checkResultsBtn');
        if (checkButton) {
            checkButton.addEventListener('click', () => this.handleCheckResults());
        }
    }

    /**
     * Track all user inputs (selects and radio buttons)
     */
    setupInputTracking() {
        // Track select dropdowns
        document.querySelectorAll('.select-input, .inline-select').forEach(select => {
            select.addEventListener('change', (e) => {
                const questionId = parseInt(e.target.getAttribute('data-answer'));
                this.userAnswers[questionId] = e.target.value;
            });
        });

        // Track radio buttons
        document.querySelectorAll('.radio-input').forEach(radio => {
            radio.addEventListener('change', (e) => {
                const questionId = parseInt(e.target.getAttribute('data-answer'));
                this.userAnswers[questionId] = e.target.value;
            });
        });
    }

    /**
     * Main handler: Check all results
     */
    handleCheckResults() {
        // Validate answers using hidden keys
        const results = this.validateAllAnswers();

        // Apply visual feedback
        this.applyVisualFeedback(results);

        // Disable all inputs
        this.disableAllInputs();

        // Display final score
        this.displayFinalScore(results);

        this.isResultsChecked = true;
    }

    /**
     * Validate all answers against hidden answer keys
     * Returns: { correct: [], incorrect: [], score: n, total: 30 }
     */
    validateAllAnswers() {
        const correct = [];
        const incorrect = [];

        for (let questionId = 1; questionId <= 30; questionId++) {
            const userAnswer = this.userAnswers[questionId] || '';
            const correctAnswer = answerKeys[questionId];
            const isCorrect = userAnswer === correctAnswer;

            if (isCorrect) {
                correct.push(questionId);
            } else {
                incorrect.push({
                    id: questionId,
                    userAnswer: userAnswer,
                    correctAnswer: correctAnswer
                });
            }
        }

        return {
            correct: correct,
            incorrect: incorrect,
            score: correct.length,
            total: 30
        };
    }

    /**
     * Apply visual feedback: green for correct, red for incorrect with answer shown
     */
    applyVisualFeedback(results) {
        // Mark correct answers with green border
        results.correct.forEach(questionId => {
            const card = this.findQuestionCard(questionId);
            if (card) {
                card.classList.add('correct');
                card.classList.remove('incorrect');
            }
        });

        // Mark incorrect answers with red border + show correct answer
        results.incorrect.forEach(item => {
            const card = this.findQuestionCard(item.id);
            if (card) {
                card.classList.add('incorrect');
                card.classList.remove('correct');

                // Add feedback: "Correct answer: X"
                const feedbackExists = card.querySelector('.answer-feedback');
                if (!feedbackExists) {
                    const feedback = document.createElement('div');
                    feedback.className = 'answer-feedback';
                    feedback.style.marginTop = '0.75rem';
                    feedback.style.fontSize = '0.85rem';
                    feedback.style.color = '#f43f5e';
                    feedback.style.fontWeight = '600';
                    feedback.textContent = `Correct answer: ${item.correctAnswer}`;
                    card.appendChild(feedback);
                }
            }
        });
    }

    /**
     * Find question card by question ID
     */
    findQuestionCard(questionId) {
        // First, try to find a question-card for Tasks 1-2
        let element = document.querySelector(`[data-question="${questionId}"]`);
        
        // If not found, try to find a gap-wrapper for Tasks 3-4
        if (!element) {
            element = document.querySelector(`.gap-wrapper[data-question="${questionId}"]`);
        }
        
        return element;
    }

    /**
     * Display final score at the bottom of the page
     */
    displayFinalScore(results) {
        const scoreDisplay = document.getElementById('scoreDisplay');
        if (!scoreDisplay) return;

        const percentage = Math.round((results.score / results.total) * 100);

        document.getElementById('scoreCount').textContent = results.score;
        document.getElementById('scorePercentage').textContent = percentage;

        scoreDisplay.style.display = 'block';

        // Smooth scroll to score
        setTimeout(() => {
            scoreDisplay.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
    }

    /**
     * Disable all inputs after checking
     */
    disableAllInputs() {
        // Disable all selects
        document.querySelectorAll('.select-input, .inline-select').forEach(select => {
            select.disabled = true;
        });

        // Disable all radio buttons
        document.querySelectorAll('.radio-input').forEach(radio => {
            radio.disabled = true;
        });

        // Disable check button
        const checkBtn = document.getElementById('checkResultsBtn');
        if (checkBtn) {
            checkBtn.disabled = true;
        }
    }
}

// ============================================
// INITIALIZE APP ON DOM READY
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    new QuizApp();
});

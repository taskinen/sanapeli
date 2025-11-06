document.addEventListener('DOMContentLoaded', () => {
    const wordDisplay = document.getElementById('word-display');
    const imageOptionsContainer = document.getElementById('image-options');
    const imageWrappers = imageOptionsContainer.querySelectorAll('.quiz-option-wrapper');
    const imageElements = imageOptionsContainer.querySelectorAll('.quiz-image');
    const feedbackDisplay = document.getElementById('feedback');
    const nextButton = document.getElementById('next-button');
    const scoreDisplay = document.getElementById('score-display');
    const newGameButton = document.getElementById('new-game-button');

    // New DOM elements for category selection
    const categorySelectionContainer = document.getElementById('category-selection');
    const gameContainer = document.getElementById('game-container');
    const categoryBodypartsButton = document.getElementById('category-bodyparts');
    const categoryColorsButton = document.getElementById('category-colors');
    const categoryPetsButton = document.getElementById('category-pets');

    // Level 2 DOM elements
    const levelDisplay = document.getElementById('level-display');
    const level2Container = document.getElementById('level2-container');
    const colorBox = document.getElementById('color-box');
    const bodypartImage = document.getElementById('bodypart-image');
    const colorInput = document.getElementById('color-input');
    const submitAnswerButton = document.getElementById('submit-answer');

    // --- Configuration ---
    const imageDirectory = 'images/';
    const bodyPartsWords = [
        'eyebrow.jpg',
        'eye.jpg',
        'nose.jpg',
        'cheek.jpg',
        'mouth.jpg',
        'lips.jpg',
        'ears.jpg',
        'neck.jpg',
        'shoulders.jpg',
    ];
    const colorWords = [
        'Green', 'Grey', 'Brown', 'Red', 'Pink', 'White', 'Black', 'Blue', 'Yellow', 'Orange', 'Purple'
    ];
    const petsWords = [
        'a cat', 'a guinea pig', 'a dog', 'a hamster', 'a lizard', 'a snake',
        'a horse', 'a spider', 'a budgie', 'a rabbit', 'a goldfish', 'a tortoise'
    ];
    const petsEmojis = {
        'a cat': '🐱',
        'a guinea pig': '🐭',
        'a dog': '🐶',
        'a hamster': '🐹',
        'a lizard': '🦎',
        'a snake': '🐍',
        'a horse': '🐴',
        'a spider': '🕷️',
        'a budgie': '🦜',
        'a rabbit': '🐰',
        'a goldfish': '🐟',
        'a tortoise': '🐢'
    };
    // --- End Configuration ---

    let words = []; // This will be set based on category selection
    let currentCategory = ''; // To store the selected category

    let currentWord = '';
    let currentFilename = ''; // Used for body parts, can be same as currentWord for colors
    let availableWords = [];
    let score = 0;
    let totalQuestions = 0;
    let currentLevel = 1;
    let level2Score = 0;
    let level2TotalQuestions = 0;
    let level2AvailableWords = [];

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    function resetGame() {
        score = 0;
        totalQuestions = 0;
        words = [];
        availableWords = [];
        currentCategory = '';
        currentLevel = 1;
        level2Score = 0;
        level2TotalQuestions = 0;
        level2AvailableWords = [];

        feedbackDisplay.textContent = '';
        nextButton.style.display = 'none';
        newGameButton.style.display = 'none';

        categorySelectionContainer.style.display = 'flex';
        gameContainer.style.display = 'none';

        imageElements.forEach((img, index) => {
            img.style.backgroundColor = '';
            img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
            img.alt = 'Option';
            img.style.display = 'inline-block';
            img.classList.remove('correct', 'incorrect');
            img.style.opacity = 1;
            img.textContent = '';
            img.style.fontSize = '';
            delete img.dataset.emoji;

            // Remove emoji overlay if it exists
            const wrapper = imageWrappers[index];
            if (wrapper) {
                const existingOverlay = wrapper.querySelector('.emoji-overlay');
                if (existingOverlay) {
                    existingOverlay.remove();
                }
            }
        });
        imageOptionsContainer.style.display = 'flex';
        scoreDisplay.style.display = 'block';
        level2Container.style.display = 'none';
        levelDisplay.textContent = 'Level 1';
        colorInput.value = '';
        colorBox.style.display = 'none';
        colorBox.textContent = '';
        colorBox.style.fontSize = '';
        bodypartImage.style.display = 'none';
    }

    function startGame(category) {
        currentCategory = category;
        if (category === 'bodyparts') {
            words = [...bodyPartsWords];
        } else if (category === 'colors') {
            words = [...colorWords];
        } else if (category === 'pets') {
            words = [...petsWords];
        }

        if (words.length < 3) {
            const existingError = document.getElementById('category-error');
            if (existingError) existingError.remove();
            const errorMsgElement = document.createElement('p');
            errorMsgElement.id = 'category-error';
            errorMsgElement.style.color = 'red';
            errorMsgElement.style.textAlign = 'center';
            errorMsgElement.textContent = `Error: Not enough items for the '${category}' category. At least 3 are needed.`;
            categorySelectionContainer.appendChild(errorMsgElement);
            setTimeout(() => {
                const errorMsg = document.getElementById('category-error');
                if (errorMsg) errorMsg.remove();
            }, 5000);
            return;
        }

        categorySelectionContainer.style.display = 'none';
        gameContainer.style.display = 'block';

        score = 0;
        totalQuestions = 0;
        availableWords = [...words];
        shuffleArray(availableWords);

        scoreDisplay.textContent = `Score: ${score}`;
        newGameButton.style.display = 'none';
        startNewRound();
    }

    async function startNewRound() {
        if (availableWords.length === 0) {
            // Check if we should start level 2
            if (currentLevel === 1) {
                startLevel2();
                return;
            }

            // Otherwise, end the game
            let endMessage = '';
            const percentage = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;
            if (percentage < 40) {
                endMessage = 'Keep practicing!';
            } else if (percentage < 70) {
                endMessage = 'You will learn these!';
            } else if (percentage < 99) {
                endMessage = 'Almost perfect, keep practicing!';
            } else {
                endMessage = 'Perfect!';
            }
            wordDisplay.textContent = endMessage;

            imageOptionsContainer.style.display = 'none';
            feedbackDisplay.textContent = `Final Score: ${score} / ${totalQuestions}`;
            nextButton.style.display = 'none';
            scoreDisplay.style.display = 'none';
            newGameButton.style.display = 'inline-block';
            return;
        }

        feedbackDisplay.textContent = '';
        nextButton.style.display = 'none';

        imageElements.forEach((img, index) => {
            img.classList.remove('correct', 'incorrect');
            img.style.opacity = 1;
            img.onclick = handleImageClick;
            img.style.backgroundColor = '';
            img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
            img.alt = 'Option';
            img.style.display = 'inline-block';
            img.textContent = '';
            img.style.fontSize = '';
            delete img.dataset.emoji;

            // Remove emoji overlay if it exists
            const wrapper = imageWrappers[index];
            if (wrapper) {
                const existingOverlay = wrapper.querySelector('.emoji-overlay');
                if (existingOverlay) {
                    existingOverlay.remove();
                }
            }
        });

        const selectedItem = availableWords.pop();
        totalQuestions++;

        let incorrectOptionsSource = [];
        if (currentCategory === 'bodyparts') {
            currentFilename = selectedItem;
            currentWord = currentFilename.substring(0, currentFilename.lastIndexOf('.'));
            incorrectOptionsSource = bodyPartsWords.filter(w => w !== currentFilename);
        } else if (currentCategory === 'pets') {
            currentWord = selectedItem;
            currentFilename = selectedItem;
            incorrectOptionsSource = petsWords.filter(p => p !== currentWord);
        } else { // colors
            currentWord = selectedItem;
            currentFilename = selectedItem;
            incorrectOptionsSource = colorWords.filter(c => c !== currentWord);
        }

        wordDisplay.textContent = currentWord;
        scoreDisplay.textContent = `Score: ${score}`;

        shuffleArray(incorrectOptionsSource);
        const incorrectChoices = incorrectOptionsSource.slice(0, 2);

        if (incorrectChoices.length < 2) {
            if (words.length >= 3 && (availableWords.length + incorrectChoices.length + 1) >= 3) {
                availableWords.push(selectedItem);
                shuffleArray(availableWords);
                totalQuestions--; // Decrement as this round didn't fully start
                startNewRound();
                return;
            }
            wordDisplay.textContent = 'Game Over! (Not enough unique options to continue)';
            imageOptionsContainer.style.display = 'none';
            feedbackDisplay.textContent = `Final Score: ${score} / ${totalQuestions - 1}`;
            nextButton.style.display = 'none';
            newGameButton.style.display = 'inline-block';
            return;
        }

        const options = [selectedItem, ...incorrectChoices];
        shuffleArray(options);

        imageElements.forEach((img, index) => {
            if (options[index]) {
                const optionValue = options[index];
                if (currentCategory === 'bodyparts') {
                    img.src = `${imageDirectory}${optionValue}`;
                    const filenameForData = optionValue.includes('/') ? optionValue.substring(optionValue.lastIndexOf('/') + 1) : optionValue;
                    img.dataset.word = filenameForData.substring(0, filenameForData.lastIndexOf('.'));
                    img.alt = img.dataset.word;
                } else if (currentCategory === 'pets') {
                    // Display emoji using overlay span
                    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
                    img.style.backgroundColor = 'transparent';
                    img.alt = optionValue;
                    img.dataset.word = optionValue;

                    // Create and add emoji overlay
                    const wrapper = imageWrappers[index];
                    if (wrapper) {
                        const emojiSpan = document.createElement('span');
                        emojiSpan.className = 'emoji-overlay';
                        emojiSpan.textContent = petsEmojis[optionValue];
                        wrapper.appendChild(emojiSpan);
                    }
                } else { // colors
                    let colorToDisplay = optionValue.toLowerCase();
                    if (optionValue.toLowerCase() === 'brown') {
                        colorToDisplay = '#8B4513'; // A common shade of brown (SaddleBrown)
                    }
                    img.style.backgroundColor = colorToDisplay;
                    img.dataset.word = optionValue;
                    img.alt = optionValue;
                }
                img.style.display = 'inline-block';
            } else {
                img.style.display = 'none';
            }
        });
    }

    function handleImageClick(event) {
        const selectedImage = event.target;
        const selectedWordValue = selectedImage.dataset.word;

        imageElements.forEach(img => img.onclick = null);

        if (selectedWordValue.toLowerCase() === currentWord.toLowerCase()) {
            feedbackDisplay.textContent = 'Correct!';
            feedbackDisplay.style.color = 'green';
            selectedImage.classList.add('correct');
            score++;
            imageElements.forEach(img => {
                if (img !== selectedImage) {
                    img.style.opacity = 0.5;
                }
            });
        } else {
            feedbackDisplay.textContent = `Incorrect.`;
            feedbackDisplay.style.color = 'red';
            selectedImage.classList.add('incorrect');
            imageElements.forEach(img => {
                if (img.dataset.word.toLowerCase() === currentWord.toLowerCase()) {
                    img.classList.add('correct');
                }
            });
        }

        scoreDisplay.textContent = `Score: ${score}`;
        nextButton.style.display = 'inline-block';
    }

    function startLevel2() {
        currentLevel = 2;
        levelDisplay.textContent = 'Level 2';

        if (currentCategory === 'colors') {
            wordDisplay.textContent = 'Type the color name!';
            colorInput.placeholder = 'Type the color name...';
        } else if (currentCategory === 'bodyparts') {
            wordDisplay.textContent = 'Type the body part name!';
            colorInput.placeholder = 'Type the body part name...';
        } else if (currentCategory === 'pets') {
            wordDisplay.textContent = 'Type the pet name (remember "a")!';
            colorInput.placeholder = 'Type the pet name (e.g., a cat)...';
        }

        // Hide level 1 elements
        imageOptionsContainer.style.display = 'none';
        nextButton.style.display = 'none';

        // Show level 2 elements
        level2Container.style.display = 'flex';

        // Reset level 2 score and prepare words
        level2Score = 0;
        level2TotalQuestions = 0;

        if (currentCategory === 'colors') {
            level2AvailableWords = [...colorWords];
        } else if (currentCategory === 'bodyparts') {
            level2AvailableWords = [...bodyPartsWords];
        } else if (currentCategory === 'pets') {
            level2AvailableWords = [...petsWords];
        }

        shuffleArray(level2AvailableWords);

        scoreDisplay.textContent = `Score: ${level2Score}`;
        feedbackDisplay.textContent = '';

        startLevel2Round();
    }

    function startLevel2Round() {
        if (level2AvailableWords.length === 0) {
            // End of level 2
            let endMessage = '';
            const totalScore = score + level2Score;
            const totalQs = totalQuestions + level2TotalQuestions;
            const percentage = totalQs > 0 ? (totalScore / totalQs) * 100 : 0;

            if (percentage < 40) {
                endMessage = 'Keep practicing!';
            } else if (percentage < 70) {
                endMessage = 'You will learn these!';
            } else if (percentage < 99) {
                endMessage = 'Almost perfect, keep practicing!';
            } else {
                endMessage = 'Perfect!';
            }
            wordDisplay.textContent = endMessage;

            level2Container.style.display = 'none';
            feedbackDisplay.textContent = `Level 1: ${score} / ${totalQuestions}\nLevel 2: ${level2Score} / ${level2TotalQuestions}\nTotal: ${totalScore} / ${totalQs}`;
            scoreDisplay.style.display = 'none';
            newGameButton.style.display = 'inline-block';
            return;
        }

        feedbackDisplay.textContent = '';
        colorInput.value = '';
        colorInput.disabled = false;
        submitAnswerButton.disabled = false;

        const selectedItem = level2AvailableWords.pop();
        level2TotalQuestions++;

        if (currentCategory === 'colors') {
            currentWord = selectedItem;

            // Hide body part image, show color box
            bodypartImage.style.display = 'none';
            colorBox.style.display = 'block';

            // Set the color box
            let colorToDisplay = selectedItem.toLowerCase();
            if (selectedItem.toLowerCase() === 'brown') {
                colorToDisplay = '#8B4513';
            }
            colorBox.style.backgroundColor = colorToDisplay;
            colorBox.textContent = '';
        } else if (currentCategory === 'bodyparts') {
            currentFilename = selectedItem;
            currentWord = currentFilename.substring(0, currentFilename.lastIndexOf('.'));

            // Hide color box, show body part image
            colorBox.style.display = 'none';
            bodypartImage.style.display = 'block';
            bodypartImage.src = `${imageDirectory}${selectedItem}`;
            bodypartImage.alt = currentWord;
        } else if (currentCategory === 'pets') {
            currentWord = selectedItem;

            // Hide body part image, show color box with emoji
            bodypartImage.style.display = 'none';
            colorBox.style.display = 'flex';
            colorBox.style.alignItems = 'center';
            colorBox.style.justifyContent = 'center';
            colorBox.style.backgroundColor = 'transparent';
            colorBox.style.fontSize = '100px';
            colorBox.textContent = petsEmojis[selectedItem];
        }

        scoreDisplay.textContent = `Score: ${level2Score}`;

        // Focus on input
        colorInput.focus();
    }

    function handleLevel2Submit() {
        const userAnswer = colorInput.value.trim();

        if (!userAnswer) {
            return;
        }

        colorInput.disabled = true;
        submitAnswerButton.disabled = true;

        if (userAnswer.toLowerCase() === currentWord.toLowerCase()) {
            feedbackDisplay.textContent = 'Correct!';
            feedbackDisplay.style.color = 'green';
            level2Score++;
        } else {
            feedbackDisplay.textContent = `Incorrect. The correct answer was: ${currentWord}`;
            feedbackDisplay.style.color = 'red';
        }

        scoreDisplay.textContent = `Score: ${level2Score}`;

        // Auto-advance after 1.5 seconds
        setTimeout(() => {
            startLevel2Round();
        }, 1500);
    }

    function initializeGame() {
        categoryBodypartsButton.addEventListener('click', () => startGame('bodyparts'));
        categoryColorsButton.addEventListener('click', () => startGame('colors'));
        categoryPetsButton.addEventListener('click', () => startGame('pets'));

        nextButton.addEventListener('click', startNewRound);
        newGameButton.addEventListener('click', resetGame);

        // Level 2 event listeners
        submitAnswerButton.addEventListener('click', handleLevel2Submit);
        colorInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleLevel2Submit();
            }
        });

        resetGame();
    }

    initializeGame();
});

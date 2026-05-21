/* ==========================================================================
   Aetheria: Mystical Tarot Creator - JavaScript Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- STATE MANAGEMENT ---
    let myCards = [];
    let soundEnabled = true;
    let audioCtx = null;
    let activeTab = 'creator';
    
    // Spread Reading state
    let readingDeck = [];
    let drawnCards = { past: null, present: null, future: null };
    let slotsDrawn = 0;
    let isShuffling = false;

    // Deep Counseling State Machine
    let counselingState = 'idle';
    let storyCardObj = null;
    let storyCardUpright = true;
    let finalCardObj = null;
    let finalCardUpright = true;

    // Default tarot cards to initialize the app
    const defaultCards = [
        {
            id: 'default-sun',
            number: 'XIX',
            title: '태양 (The Sun)',
            type: 'Major Arcana',
            borderClass: 'border-gold-filigree',
            themeClass: 'theme-soft-peach',
            illustSrc: 'assets/illustration_sun.png',
            meaningUpright: '성공, 생명력, 기쁨, 명확성, 긍정',
            meaningReversed: '일시적 지연, 그림자, 열정 과잉, 오만',
            description: '태양 카드는 찬란하게 내리쬐는 생명의 열기로 모든 어둠을 거둡니다. 진실된 승리와 축복, 성공적인 인간관계를 대변하는 최고의 길조 카드입니다.',
            isDefault: true
        },
        {
            id: 'default-moon',
            number: 'XVIII',
            title: '달 (The Moon)',
            type: 'Major Arcana',
            borderClass: 'border-silver-stars',
            themeClass: 'theme-cosmic-blue',
            illustSrc: 'assets/illustration_moon.png',
            meaningUpright: '직관, 무의식, 꿈, 숨겨진 진실, 상상력',
            meaningReversed: '혼란 해소, 불안 종식, 미묘한 변화의 감지',
            description: '달 카드는 무의식의 깊은 강물과 밤하늘에 서린 환영을 가리킵니다. 겉보기와 다른 상황이나 아직 드러나지 않은 감정에 주의하고 직관을 믿으라는 신호입니다.',
            isDefault: true
        },
        {
            id: 'default-star',
            number: 'XVII',
            title: '별 (The Star)',
            type: 'Major Arcana',
            borderClass: 'border-minimal-celestial',
            themeClass: 'theme-emerald-night',
            illustSrc: 'assets/illustration_star.png',
            meaningUpright: '희망, 믿음, 치유, 영감, 평화',
            meaningReversed: '실망, 비관주의, 일시적인 기회 박탈, 무기력',
            description: '별 카드는 폭풍우가 지나간 밤하늘에 홀연히 빛나는 은하수처럼 평화와 치유의 영감을 부어줍니다. 미래에 대한 강한 확신과 영적 정화를 암시합니다.',
            isDefault: true
        }
    ];

    // --- ELEMENT SELECTORS ---
    const navButtons = document.querySelectorAll('.nav-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    // Editor Form Inputs
    const cardNumSelect = document.getElementById('card-num');
    const customNumWrapper = document.getElementById('custom-num-wrapper');
    const customNumInput = document.getElementById('custom-num');
    const cardTitleInput = document.getElementById('card-title');
    const cardTypeSelect = document.getElementById('card-type');
    const themeSelectBtns = document.querySelectorAll('.theme-select-btn[data-theme]');
    const borderSelectBtns = document.querySelectorAll('.theme-select-btn[data-border]');
    const illustOptions = document.querySelectorAll('.illust-option');
    const meaningUprightInput = document.getElementById('meaning-upright');
    const meaningReversedInput = document.getElementById('meaning-reversed');
    const cardDescInput = document.getElementById('card-desc');
    
    // Editor Preview Elements
    const previewCard = document.getElementById('preview-card-element');
    const previewFront = previewCard.querySelector('.card-front');
    const previewNumber = previewCard.querySelector('.card-number-text');
    const previewTitle = previewCard.querySelector('.card-title-text');
    const previewType = previewCard.querySelector('.card-type-text');
    const previewArt = document.getElementById('card-art-preview');
    const previewUprightVal = document.getElementById('preview-upright-val');
    const previewReversedVal = document.getElementById('preview-reversed-val');
    
    // Editor Actions
    const saveCardBtn = document.getElementById('save-card-btn');
    const downloadCardBtn = document.getElementById('download-card-btn');
    const flipCardBtn = document.getElementById('flip-card-btn');
    
    // Gallery Elements
    const galleryGrid = document.getElementById('gallery-grid');
    const galleryEmpty = document.getElementById('gallery-empty');
    const redirectToCreatorBtn = document.querySelector('.redirect-to-creator-btn');
    
    // Modal Elements
    const modal = document.getElementById('card-detail-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const modalFlipBtn = document.getElementById('modal-flip-btn');
    const modalDownloadBtn = document.getElementById('modal-download-btn');
    const modalDeleteBtn = document.getElementById('modal-delete-btn');
    const modalCardContainer = document.getElementById('modal-card-container');
    const modalType = document.getElementById('modal-card-type');
    const modalTitle = document.getElementById('modal-card-title');
    const modalMeaningUpright = document.getElementById('modal-meaning-upright');
    const modalMeaningReversed = document.getElementById('modal-meaning-reversed');
    const modalDesc = document.getElementById('modal-card-desc');
    let modalActiveCard = null; // Holds card object currently viewed in modal
    
    // Reading Spread Elements
    const shuffleDrawBtn = document.getElementById('shuffle-draw-btn');
    const resetReadingBtn = document.getElementById('reset-reading-btn');
    const interactiveDeck = document.getElementById('interactive-deck');
    const spreadSlotsContainer = document.getElementById('reading-spread-slots');
    const readingCardCountSelect = document.getElementById('reading-card-count');
    const interpretationsListContainer = document.getElementById('reading-interpretations-list');
    const deepCounselingSection = document.getElementById('deep-counseling-section');
    const counselingChatBox = document.getElementById('counseling-chat-box');
    const counselingUserInput = document.getElementById('counseling-user-input');
    const sendCounselingBtn = document.getElementById('send-counseling-btn');
    const counselingExtraDrawZone = document.getElementById('counseling-extra-draw-zone');
    const counselingExtraDrawInstruction = document.getElementById('counseling-extra-draw-instruction');
    const counselingDrawBtn = document.getElementById('counseling-draw-btn');
    const interpretationPanel = document.getElementById('interpretation-results');
    
    // Sound & Toast
    const soundToggle = document.getElementById('sound-toggle');
    const toastContainer = document.getElementById('toast-container');

    // --- SOUND SYNTHESIS ENGINE (Web Audio API) ---
    function initAudio() {
        try {
            if (!audioCtx) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (AudioContextClass) {
                    audioCtx = new AudioContextClass();
                } else {
                    console.warn('AudioContext not supported by this browser.');
                    soundEnabled = false;
                    return;
                }
            }
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
        } catch (e) {
            console.error('AudioContext initialization failed, disabling sounds:', e);
            soundEnabled = false;
        }
    }

    function playSound(type) {
        if (!soundEnabled) return;
        try {
            initAudio();
            
            if (type === 'flip') {
                // Synthesize paper card rustle/flip
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                const filter = audioCtx.createBiquadFilter();
                
                osc.type = 'triangle';
                filter.type = 'lowpass';
                
                osc.frequency.setValueAtTime(150, audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.15);
                
                filter.frequency.setValueAtTime(600, audioCtx.currentTime);
                filter.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.2);
                
                gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
                
                osc.connect(filter);
                filter.connect(gain);
                gain.connect(audioCtx.destination);
                
                osc.start();
                osc.stop(audioCtx.currentTime + 0.22);
                
            } else if (type === 'shuffle') {
                // Synthesize cards rubbing together (white noise bursts)
                const bufferSize = audioCtx.sampleRate * 0.4;
                const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    data[i] = Math.random() * 2 - 1;
                }
                
                const noiseNode = audioCtx.createBufferSource();
                noiseNode.buffer = buffer;
                
                const filter = audioCtx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(800, audioCtx.currentTime);
                filter.Q.setValueAtTime(1.5, audioCtx.currentTime);
                
                const gain = audioCtx.createGain();
                gain.gain.setValueAtTime(0, audioCtx.currentTime);
                gain.gain.linearRampToValueAtTime(0.12, audioCtx.currentTime + 0.05);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
                
                noiseNode.connect(filter);
                filter.connect(gain);
                gain.connect(audioCtx.destination);
                
                noiseNode.start();
                noiseNode.stop(audioCtx.currentTime + 0.4);
                
            } else if (type === 'bell') {
                // Mystical bell sound (chime)
                const now = audioCtx.currentTime;
                
                // Root note
                createChime(587.33, 0.15, 1.2); // D5
                // Harmonics
                createChime(880, 0.05, 0.8);    // A5
                createChime(1174.66, 0.03, 0.5); // D6
            }
        } catch (e) {
            console.error('Audio synthesis failed:', e);
        }
    }

    function createChime(freq, volume, duration) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        
        gain.gain.setValueAtTime(volume, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + duration + 0.1);
    }

    // Toggle sound button UI
    soundToggle.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        if (soundEnabled) {
            soundToggle.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
            soundToggle.title = '음소거 켜기/끄기';
            initAudio();
            playSound('bell');
        } else {
            soundToggle.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
            soundToggle.title = '음소거 켜기/끄기';
        }
    });

    // --- TAB SWITCH LOGIC ---
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            if (activeTab === targetTab) return;
            
            navButtons.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            
            btn.classList.add('active');
            const targetPane = document.getElementById(`tab-${targetTab}`);
            targetPane.classList.add('active');
            
            activeTab = targetTab;
            playSound('flip');

            // Hook for refreshing layout when opening gallery
            if (activeTab === 'gallery') {
                renderGallery();
            }
            if (activeTab === 'reading') {
                updateZodiacDisplay();
            }
        });
    });

    // --- CARD EDITOR REAL-TIME UPDATES ---
    function getEditorCardState() {
        let number = cardNumSelect.value;
        if (number === 'CUSTOM') {
            number = customNumInput.value.trim().toUpperCase() || '?';
        }
        
        const title = cardTitleInput.value.trim() || '이름 없는 카드';
        const type = cardTypeSelect.value;
        const upright = meaningUprightInput.value.trim() || '-';
        const reversed = meaningReversedInput.value.trim() || '-';
        const description = cardDescInput.value.trim() || '설명이 없습니다.';
        
        // Active border
        const activeBorderBtn = document.querySelector('.theme-select-btn[data-border].active');
        const borderClass = activeBorderBtn ? activeBorderBtn.getAttribute('data-border') : 'border-gold-filigree';
        
        // Active theme
        const activeThemeBtn = document.querySelector('.theme-select-btn[data-theme].active');
        const themeClass = activeThemeBtn ? activeThemeBtn.getAttribute('data-theme') : 'theme-midnight-violet';
        
        // Active illustration
        const activeIllust = document.querySelector('.illust-option.active');
        const illustSrc = activeIllust ? activeIllust.getAttribute('data-illust') : 'assets/illustration_sun.png';

        return {
            number,
            title,
            type,
            borderClass,
            themeClass,
            illustSrc,
            meaningUpright: upright,
            meaningReversed: reversed,
            description
        };
    }

    function updatePreview() {
        const state = getEditorCardState();
        
        // Update texts
        previewNumber.textContent = state.number;
        previewTitle.textContent = state.title;
        previewType.textContent = state.type;
        previewUprightVal.textContent = state.meaningUpright;
        previewReversedVal.textContent = state.meaningReversed;
        
        // Update illustration source
        if (previewArt.getAttribute('src') !== state.illustSrc) {
            previewArt.setAttribute('src', state.illustSrc);
        }
        
        // Reset classes on front face and apply new ones
        previewFront.className = 'card-face card-front';
        previewFront.classList.add(state.borderClass);
        previewFront.classList.add(state.themeClass);
    }

    // Toggle custom card number input visibility
    cardNumSelect.addEventListener('change', () => {
        if (cardNumSelect.value === 'CUSTOM') {
            customNumWrapper.classList.remove('hidden');
        } else {
            customNumWrapper.classList.add('hidden');
        }
        updatePreview();
    });

    // Standard inputs event listeners
    [customNumInput, cardTitleInput, cardTypeSelect, meaningUprightInput, meaningReversedInput, cardDescInput].forEach(input => {
        input.addEventListener('input', updatePreview);
        input.addEventListener('change', updatePreview);
    });

    // Theme Selector Button Clicks
    themeSelectBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            themeSelectBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updatePreview();
            playSound('flip');
        });
    });

    // Border Selector Button Clicks
    borderSelectBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            borderSelectBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updatePreview();
            playSound('flip');
        });
    });

    // Illustration Options Selector Clicks (Event Delegation)
    const illustSelector = document.querySelector('.illust-selector');
    if (illustSelector) {
        illustSelector.addEventListener('click', (e) => {
            const opt = e.target.closest('.illust-option');
            if (opt) {
                const options = illustSelector.querySelectorAll('.illust-option');
                options.forEach(o => o.classList.remove('active'));
                opt.classList.add('active');
                updatePreview();
                playSound('flip');
            }
        });
    }

    // Custom File Uploader Integration
    const customIllustFile = document.getElementById('custom-illust-file');
    const fileNameDisplay = document.getElementById('file-name-display');

    if (customIllustFile) {
        customIllustFile.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            if (fileNameDisplay) {
                fileNameDisplay.textContent = file.name;
            }

            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    // Scale down to a maximum of 800px dimension to fit within LocalStorage constraints while maintaining high visual quality
                    const maxDim = 800;
                    let width = img.width;
                    let height = img.height;
                    
                    if (width > maxDim || height > maxDim) {
                        if (width > height) {
                            height = Math.round((height * maxDim) / width);
                            width = maxDim;
                        } else {
                            width = Math.round((width * maxDim) / height);
                            height = maxDim;
                        }
                    }
                    
                    canvas.width = width;
                    canvas.height = height;
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    // Compress to JPEG with 85% quality for a brilliant balance between size and detail
                    const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
                    
                    if (illustSelector) {
                        let customOpt = illustSelector.querySelector('.illust-option[data-is-custom="true"]');
                        if (!customOpt) {
                            customOpt = document.createElement('div');
                            customOpt.className = 'illust-option';
                            customOpt.setAttribute('data-is-custom', 'true');
                            
                            const innerImg = document.createElement('img');
                            innerImg.alt = '커스텀';
                            
                            const innerSpan = document.createElement('span');
                            innerSpan.textContent = '커스텀';
                            
                            customOpt.appendChild(innerImg);
                            customOpt.appendChild(innerSpan);
                            illustSelector.appendChild(customOpt);
                        }
                        
                        customOpt.setAttribute('data-illust', compressedDataUrl);
                        customOpt.querySelector('img').src = compressedDataUrl;
                        
                        const options = illustSelector.querySelectorAll('.illust-option');
                        options.forEach(o => o.classList.remove('active'));
                        customOpt.classList.add('active');
                        
                        updatePreview();
                        playSound('flip');
                        showToast('커스텀 이미지가 성공적으로 로드되었습니다!');
                    }
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // --- 3D CARD TILT & GLARE EFFECT ---
    const MAX_ROTATION = 18; // Max tilt degrees

    function handleCardMouseMove(e, cardEl) {
        const rect = cardEl.getBoundingClientRect();
        const x = e.clientX - rect.left; //x position within the element.
        const y = e.clientY - rect.top;  //y position within the element.
        
        const width = rect.width;
        const height = rect.height;
        
        const rX = ((y / height) * MAX_ROTATION - (MAX_ROTATION / 2)) * -1; // invert for natural feel
        const rY = (x / width) * MAX_ROTATION - (MAX_ROTATION / 2);
        
        // Glare variables
        const px = (x / width) * 100;
        const py = (y / height) * 100;

        cardEl.style.transform = `rotateX(${rX}deg) rotateY(${rY}deg)`;
        cardEl.style.setProperty('--glare-x', `${px}%`);
        cardEl.style.setProperty('--glare-y', `${py}%`);
    }

    function handleCardMouseLeave(cardEl) {
        cardEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
        cardEl.style.setProperty('--glare-x', '50%');
        cardEl.style.setProperty('--glare-y', '50%');
    }

    // Apply tilt listener to preview card
    previewCard.addEventListener('mousemove', (e) => {
        // Only tilt if not flipped
        if (!previewCard.classList.contains('flipped')) {
            handleCardMouseMove(e, previewCard);
        }
    });

    previewCard.addEventListener('mouseleave', () => {
        handleCardMouseLeave(previewCard);
    });

    // Preview Rotate/Flip button
    function toggleCardFlip(cardEl) {
        cardEl.classList.toggle('flipped');
        playSound('flip');
    }

    flipCardBtn.addEventListener('click', () => {
        toggleCardFlip(previewCard);
    });

    previewCard.addEventListener('click', () => {
        toggleCardFlip(previewCard);
    });

    // --- NOTIFICATION TOAST FUNCTION ---
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
        toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
        
        toastContainer.appendChild(toast);
        
        // Remove toast after 3s
        setTimeout(() => {
            toast.classList.add('toast-out');
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 3000);
    }

    // --- LOCAL STORAGE DATA HANDLING ---
    function loadSavedCards() {
        const stored = localStorage.getItem('aetheria_tarot_cards');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed)) {
                    myCards = parsed;
                } else {
                    myCards = [...defaultCards];
                    saveToLocalStorage();
                }
            } catch (e) {
                console.error('Error parsing stored cards, using defaults', e);
                myCards = [...defaultCards];
                saveToLocalStorage();
            }
        } else {
            // First time load: load default cards
            myCards = [...defaultCards];
            saveToLocalStorage();
        }
    }

    function saveToLocalStorage() {
        localStorage.setItem('aetheria_tarot_cards', JSON.stringify(myCards));
    }

    // Save Card action
    saveCardBtn.addEventListener('click', () => {
        const state = getEditorCardState();
        
        // Create unique ID
        const newCard = {
            id: 'card-' + Date.now(),
            ...state,
            isDefault: false
        };
        
        myCards.push(newCard);
        saveToLocalStorage();
        playSound('bell');
        showToast('타로 카드가 갤러리에 안전하게 저장되었습니다!');
    });

    // --- RENDER GALLERY GRID ---
    function renderGallery() {
        loadSavedCards();
        galleryGrid.innerHTML = '';
        
        if (myCards.length === 0) {
            galleryGrid.classList.add('hidden');
            galleryEmpty.classList.remove('hidden');
            return;
        }
        
        galleryGrid.classList.remove('hidden');
        galleryEmpty.classList.add('hidden');
        
        myCards.forEach(card => {
            const cardEl = createGalleryCardDOM(card);
            galleryGrid.appendChild(cardEl);
        });
    }

    function createGalleryCardDOM(card) {
        const wrapper = document.createElement('div');
        wrapper.className = 'gallery-card-wrapper';
        wrapper.setAttribute('data-id', card.id);
        
        // Simplified HTML matching original structure but smaller
        wrapper.innerHTML = `
            <div class="card-3d">
                <div class="card-face card-front ${card.borderClass} ${card.themeClass}">
                    <div class="border-decor-layer"></div>
                    <div class="card-content">
                        <div class="card-top-header">
                            <span class="card-number-text">${card.number}</span>
                        </div>
                        <div class="card-art-container">
                            <img src="${card.illustSrc}" alt="${card.title}">
                            <div class="foil-glare"></div>
                        </div>
                        <div class="card-info-footer">
                            <h3 class="card-title-text">${card.title}</h3>
                            <span class="card-type-text">${card.type}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Apply mouse tilt to gallery card
        const card3D = wrapper.querySelector('.card-3d');
        card3D.addEventListener('mousemove', (e) => handleCardMouseMove(e, card3D));
        card3D.addEventListener('mouseleave', () => handleCardMouseLeave(card3D));
        
        // Click opens detailed view in modal
        wrapper.addEventListener('click', () => {
            openCardModal(card);
        });
        
        return wrapper;
    }

    redirectToCreatorBtn.addEventListener('click', () => {
        // Click creator tab button
        document.querySelector('.nav-btn[data-tab="creator"]').click();
    });

    // --- GALLERY CARD DETAILED MODAL ---
    function openCardModal(card) {
        modalActiveCard = card;
        
        // Set info texts
        modalTitle.textContent = card.title;
        modalType.textContent = card.type;
        modalMeaningUpright.textContent = card.meaningUpright;
        modalMeaningReversed.textContent = card.meaningReversed;
        modalDesc.textContent = card.description;
        
        // Clean and load the card preview representation
        modalCardContainer.innerHTML = '';
        const modalPreviewCard = document.createElement('div');
        modalPreviewCard.className = 'card-3d';
        modalPreviewCard.id = 'modal-card-element';
        
        modalPreviewCard.innerHTML = `
            <!-- FRONT -->
            <div class="card-face card-front ${card.borderClass} ${card.themeClass}">
                <div class="border-decor-layer"></div>
                <div class="card-content">
                    <div class="card-top-header">
                        <span class="card-number-text">${card.number}</span>
                    </div>
                    <div class="card-art-container">
                        <img src="${card.illustSrc}" alt="${card.title}">
                        <div class="foil-glare"></div>
                    </div>
                    <div class="card-info-footer">
                        <h3 class="card-title-text">${card.title}</h3>
                        <span class="card-type-text">${card.type}</span>
                    </div>
                </div>
            </div>
            <!-- BACK -->
            <div class="card-face card-back">
                <div class="back-border-decor"></div>
                <div class="back-design">
                    <div class="back-center-mandala">
                        <i class="fa-solid fa-compass logo-icon-back"></i>
                    </div>
                    <div class="back-stars-decor"></div>
                </div>
            </div>
        `;
        
        modalCardContainer.appendChild(modalPreviewCard);

        // Tilt effect on modal card
        modalPreviewCard.addEventListener('mousemove', (e) => {
            if (!modalPreviewCard.classList.contains('flipped')) {
                handleCardMouseMove(e, modalPreviewCard);
            }
        });
        modalPreviewCard.addEventListener('mouseleave', () => {
            handleCardMouseLeave(modalPreviewCard);
        });
        
        modalPreviewCard.addEventListener('click', () => {
            toggleCardFlip(modalPreviewCard);
        });

        // Toggle delete button: hide if default card
        if (card.isDefault) {
            modalDeleteBtn.classList.add('hidden');
        } else {
            modalDeleteBtn.classList.remove('hidden');
        }
        
        // Open modal overlay
        modal.classList.remove('hidden');
        playSound('bell');
    }

    function closeModal() {
        modal.classList.add('hidden');
        modalActiveCard = null;
        playSound('flip');
    }

    closeModalBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        // Close if click outside modal-content
        if (e.target === modal) {
            closeModal();
        }
    });

    modalFlipBtn.addEventListener('click', () => {
        const modalCard = document.getElementById('modal-card-element');
        if (modalCard) {
            toggleCardFlip(modalCard);
        }
    });

    // Delete card action
    modalDeleteBtn.addEventListener('click', () => {
        if (!modalActiveCard || modalActiveCard.isDefault) return;
        
        if (confirm('이 타로 카드를 영구 삭제하시겠습니까?')) {
            myCards = myCards.filter(c => c.id !== modalActiveCard.id);
            saveToLocalStorage();
            closeModal();
            renderGallery();
            showToast('카드가 안전하게 파기되었습니다.', 'error');
        }
    });

    // --- HTML5 CANVAS IMAGE EXPORT ---
    function downloadCardAsImage(card) {
        // Read download scale from select box
        const scaleSelect = document.getElementById('download-scale');
        const scale = scaleSelect ? parseInt(scaleSelect.value) || 1 : 1;
        
        // Logical bounds
        const logicalW = 540;
        const logicalH = 890;

        // Create an offscreen canvas
        const canvas = document.createElement('canvas');
        canvas.width = logicalW * scale; // High resolution based on scale
        canvas.height = logicalH * scale;
        const ctx = canvas.getContext('2d');
        
        // Enable scaling
        ctx.scale(scale, scale);
        
        // Setup base font
        ctx.font = 'normal 18px "Cinzel", "Outfit", serif';

        // Load illustration image
        const img = new Image();
        img.crossOrigin = 'Anonymous'; // Avoid tainted canvas
        img.src = card.illustSrc;
        
        img.onload = function() {
            try {
                // 1. Draw Theme Background Gradient
                let gradient = ctx.createLinearGradient(0, 0, logicalW, logicalH);
                
                switch(card.themeClass) {
                    case 'theme-emerald-night':
                        gradient.addColorStop(0, '#092019');
                        gradient.addColorStop(1, '#030a08');
                        break;
                    case 'theme-crimson-dawn':
                        gradient.addColorStop(0, '#2b0c14');
                        gradient.addColorStop(1, '#0e0205');
                        break;
                    case 'theme-cosmic-blue':
                        gradient.addColorStop(0, '#0b1a30');
                        gradient.addColorStop(1, '#040914');
                        break;
                    case 'theme-soft-peach':
                        gradient.addColorStop(0, '#3d232c');
                        gradient.addColorStop(1, '#1e0f14');
                        break;
                    case 'theme-midnight-violet':
                    default:
                        gradient.addColorStop(0, '#1b1233');
                        gradient.addColorStop(1, '#0d081b');
                }
                
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, logicalW, logicalH);
                
                // 2. Draw border style
                ctx.lineWidth = 6;
                let primaryColor = '#e2c074';
                let secondaryColor = '#aa863c';
                
                if (card.borderClass === 'border-silver-stars') {
                    primaryColor = '#e8e8e8';
                    secondaryColor = '#a8a8a8';
                } else if (card.borderClass === 'border-mystic-ivy') {
                    primaryColor = '#3e8e41';
                    secondaryColor = '#1e3f20';
                } else if (card.borderClass === 'border-minimal-celestial') {
                    primaryColor = 'rgba(226, 192, 116, 0.5)';
                    secondaryColor = 'rgba(226, 192, 116, 0.2)';
                }
                
                // Draw Outer border
                ctx.strokeStyle = secondaryColor;
                ctx.strokeRect(10, 10, logicalW - 20, logicalH - 20);
                
                // Draw Inner border
                ctx.strokeStyle = primaryColor;
                ctx.lineWidth = 2;
                ctx.strokeRect(20, 20, logicalW - 40, logicalH - 40);
                
                // Decorative corners for Gold/Silver
                if (card.borderClass === 'border-gold-filigree' || card.borderClass === 'border-silver-stars') {
                    ctx.strokeRect(26, 26, logicalW - 52, logicalH - 52);
                }

                // 3. Draw Card Number
                ctx.fillStyle = primaryColor;
                ctx.font = '800 28px "Cinzel"';
                ctx.textAlign = 'center';
                ctx.fillText(card.number, logicalW / 2, 70);

                // 4. Draw Illustration Art
                const artX = 40;
                const artY = 110;
                const artW = logicalW - 80;
                const artH = logicalH - 290;
                
                // Draw black box background for art
                ctx.fillStyle = '#000000';
                ctx.fillRect(artX, artY, artW, artH);
                
                // Draw image cropped to cover art container
                ctx.drawImage(img, artX, artY, artW, artH);
                
                // Draw thin gold frame around art
                ctx.strokeStyle = 'rgba(226, 192, 116, 0.3)';
                ctx.lineWidth = 2;
                ctx.strokeRect(artX, artY, artW, artH);

                // 5. Draw Card Footer Title & Type
                ctx.fillStyle = '#fbe6ad';
                ctx.font = '600 24px "Cinzel", "Noto Serif KR"';
                ctx.fillText(card.title, logicalW / 2, logicalH - 110);
                
                ctx.fillStyle = '#b8b3c3';
                ctx.font = '500 14px "Outfit"';
                ctx.fillText(card.type.toUpperCase(), logicalW / 2, logicalH - 70);

                // 6. Trigger Download link
                const dataURL = canvas.toDataURL('image/png');
                const link = document.createElement('a');
                link.download = `${card.title.replace(/\s+/g, '_')}_tarot.png`;
                link.href = dataURL;
                link.click();
                
                showToast('타로 카드가 성공적으로 다운로드되었습니다!');
            } catch (e) {
                console.error('Image export failed due to security/cross-origin constraints', e);
                showToast('이미지 처리 중 오류가 발생했습니다. 브라우저 보안 설정을 확인해주세요.', 'error');
            }
        };
        
        img.onerror = function() {
            showToast('에셋 이미지를 읽을 수 없어 다운로드에 실패했습니다.', 'error');
        };
    }

    // Bind Image download actions
    downloadCardBtn.addEventListener('click', () => {
        const state = getEditorCardState();
        downloadCardAsImage(state);
    });

    modalDownloadBtn.addEventListener('click', () => {
        if (modalActiveCard) {
            downloadCardAsImage(modalActiveCard);
        }
    });

    // --- TAB 3: TAROT DYNAMIC SPREAD & DEEP COUNSELING LOGIC ---
    
    // Zodiac Calculations
    function getZarInfo(month, day) {
        const zodiacs = [
            { name: '염소자리', eng: 'Capricorn', month: 1, day: 20, element: '흙 (Earth)', planet: '토성 (Saturn)', symbol: '♑' },
            { name: '물병자리', eng: 'Aquarius', month: 2, day: 19, element: '바람 (Air)', planet: '천왕성 (Uranus)', symbol: '♒' },
            { name: '물고기자리', eng: 'Pisces', month: 3, day: 21, element: '물 (Water)', planet: '해왕성 (Neptune)', symbol: '♓' },
            { name: '양자리', eng: 'Aries', month: 4, day: 20, element: '불 (Fire)', planet: '화성 (Mars)', symbol: '♈' },
            { name: '황소자리', eng: 'Taurus', month: 5, day: 21, element: '흙 (Earth)', planet: '금성 (Venus)', symbol: '♉' },
            { name: '쌍둥이자리', eng: 'Gemini', month: 6, day: 21, element: '바람 (Air)', planet: '수성 (Mercury)', symbol: '♊' },
            { name: '게자리', eng: 'Cancer', month: 7, day: 23, element: '물 (Water)', planet: '달 (Moon)', symbol: '♋' },
            { name: '사자자리', eng: 'Leo', month: 8, day: 23, element: '불 (Fire)', planet: '태양 (Sun)', symbol: '♌' },
            { name: '처녀자리', eng: 'Virgo', month: 9, day: 23, element: '흙 (Earth)', planet: '수성 (Mercury)', symbol: '♍' },
            { name: '천칭자리', eng: 'Libra', month: 10, day: 23, element: '바람 (Air)', planet: '금성 (Venus)', symbol: '♎' },
            { name: '전갈자리', eng: 'Scorpio', month: 11, day: 22, element: '물 (Water)', planet: '명왕성 (Pluto)', symbol: '♏' },
            { name: '사수자리', eng: 'Sagittarius', month: 12, day: 22, element: '불 (Fire)', planet: '목성 (Jupiter)', symbol: '♐' }
        ];

        let zod = null;
        if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) zod = zodiacs[0];
        else if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) zod = zodiacs[1];
        else if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) zod = zodiacs[2];
        else if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) zod = zodiacs[3];
        else if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) zod = zodiacs[4];
        else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) zod = zodiacs[5];
        else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) zod = zodiacs[6];
        else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) zod = zodiacs[7];
        else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) zod = zodiacs[8];
        else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) zod = zodiacs[9];
        else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) zod = zodiacs[10];
        else zod = zodiacs[11];

        let decanNum = 1;
        let decanRange = '';
        let decanRuler = '';
        let tarotCard = '';
        let decanMeaning = '';

        if (zod.eng === 'Capricorn') {
            if (day >= 22 && day <= 31) {
                decanNum = 1; decanRange = '12월 22일 ~ 12월 31일'; decanRuler = '토성 (Saturn)'; tarotCard = '펜타클 2 (Two of Pentacles)';
                decanMeaning = '구조와 규칙성 위에 세워진 유연한 조화와 삶의 균형을 도모하는 기운';
            } else if (day >= 1 && day <= 10) {
                decanNum = 2; decanRange = '1월 1일 ~ 1월 10일'; decanRuler = '금성 (Venus)'; tarotCard = '펜타클 3 (Three of Pentacles)';
                decanMeaning = '장인 정신과 협동, 공동의 목표를 위해 성실히 돌을 쌓아 올리는 실천적 기운';
            } else {
                decanNum = 3; decanRange = '1월 11일 ~ 1월 19일'; decanRuler = '수성 (Mercury)'; tarotCard = '펜타클 4 (Four of Pentacles)';
                decanMeaning = '안정과 보존, 자신이 일구어낸 내적/외적 자산을 견고히 지키는 통제적 기운';
            }
        } else if (zod.eng === 'Aquarius') {
            if (day >= 20 && day <= 29) {
                decanNum = 1; decanRange = '1월 20일 ~ 1월 29일'; decanRuler = '천왕성 (Uranus)'; tarotCard = '소드 5 (Five of Swords)';
                decanMeaning = '인습에 저항하고 독창성을 발현하기 위한 정신적 갈등과 개혁의 기운';
            } else if (day >= 30 && day <= 8) {
                decanNum = 2; decanRange = '1월 30일 ~ 2월 8일'; decanRuler = '수성 (Mercury)'; tarotCard = '소드 6 (Six of Swords)';
                decanMeaning = '합리적 생각과 이성적 통찰로 혼란을 딛고 조용한 배움을 향해 이동하는 치유의 기운';
            } else {
                decanNum = 3; decanRange = '2월 9일 ~ 2월 18일'; decanRuler = '금성 (Venus)'; tarotCard = '소드 7 (Seven of Swords)';
                decanMeaning = '기발한 지략과 타협하지 않는 독립성으로 돌파구를 마련하는 영리한 바람 기운';
            }
        } else if (zod.eng === 'Pisces') {
            if (day >= 19 && day <= 28) {
                decanNum = 1; decanRange = '2월 19일 ~ 2월 28일'; decanRuler = '해왕성 (Neptune)'; tarotCard = '컵 8 (Eight of Cups)';
                decanMeaning = '기존의 물질적 집착을 뒤로하고 더 높은 차원의 영적 의미를 찾아 떠나는 초월적 기운';
            } else if (day >= 1 && day <= 10) {
                decanNum = 2; decanRange = '3월 1일 ~ 3월 10일'; decanRuler = '목성 (Jupiter)'; tarotCard = '컵 9 (Nine of Cups)';
                decanMeaning = '내면의 정서적 포만감과 기쁨, 소원의 실현을 끌어안는 긍정적이고 풍요로운 물의 기운';
            } else {
                decanNum = 3; decanRange = '3월 11일 ~ 3월 20일'; decanRuler = '화성 (Mars)'; tarotCard = '컵 10 (Ten of Cups)';
                decanMeaning = '감정의 종착지에서 이루는 영혼의 결합과 조화, 가족적이고 원만한 완성을 가리키는 기운';
            }
        } else if (zod.eng === 'Aries') {
            if (day >= 21 && day <= 30) {
                decanNum = 1; decanRange = '3월 21일 ~ 3월 30일'; decanRuler = '화성 (Mars)'; tarotCard = '완드 3 (Three of Wands)';
                decanMeaning = '미지의 영토를 바라보며 모험과 비전을 펼치는 거침없는 불꽃의 개척 기운';
            } else if (day >= 31 && day <= 9) {
                decanNum = 2; decanRange = '3월 31일 ~ 4월 9일'; decanRuler = '태양 (Sun)'; tarotCard = '완드 4 (Four of Wands)';
                decanMeaning = '불타는 열정 속에서 마침내 세워낸 견고한 평화와 축하, 결속의 조화로운 기운';
            } else {
                decanNum = 3; decanRange = '4월 10일 ~ 4월 19일'; decanRuler = '목성 (Jupiter)'; tarotCard = '완드 5 (Five of Wands)';
                decanMeaning = '자신을 증명하기 위한 건전한 경쟁과 활기찬 충돌을 수용하는 도전적 기운';
            }
        } else if (zod.eng === 'Taurus') {
            if (day >= 20 && day <= 29) {
                decanNum = 1; decanRange = '4월 20일 ~ 4월 29일'; decanRuler = '금성 (Venus)'; tarotCard = '펜타클 5 (Five of Pentacles)';
                decanMeaning = '물질적 고난 속에서 역설적으로 영적 단합과 마음의 진실을 발견하게 하는 교훈의 기운';
            } else if (day >= 30 && day <= 9) {
                decanNum = 2; decanRange = '4월 30일 ~ 5월 9일'; decanRuler = '수성 (Mercury)'; tarotCard = '펜타클 6 (Six of Pentacles)';
                decanMeaning = '풍요를 나누고 자비를 베풀어 세상의 에너지를 순환시키는 자애로운 흙의 기운';
            } else {
                decanNum = 3; decanRange = '5월 10일 ~ 5월 20일'; decanRuler = '토성 (Saturn)'; tarotCard = '펜타클 7 (Seven of Pentacles)';
                decanMeaning = '자신이 땀 흘려 가꾼 수확물을 인내심 있게 바라보며 재평가하고 성장하는 기다림의 기운';
            }
        } else if (zod.eng === 'Gemini') {
            if (day >= 21 && day <= 31) {
                decanNum = 1; decanRange = '5월 21일 ~ 5월 31일'; decanRuler = '수성 (Mercury)'; tarotCard = '소드 8 (Eight of Swords)';
                decanMeaning = '생각의 과잉으로 인한 내적 장벽을 무너뜨려 소통의 가능성을 깨닫게 만드는 정신적 기운';
            } else if (day >= 1 && day <= 10) {
                decanNum = 2; decanRange = '6월 1일 ~ 6월 10일'; decanRuler = '금성 (Venus)'; tarotCard = '소드 9 (Nine of Swords)';
                decanMeaning = '상상 속의 불안과 악몽을 대면하여, 명료한 자각과 해방으로 이끄는 정서적 고해의 기운';
            } else {
                decanNum = 3; decanRange = '6월 11일 ~ 6월 20일'; decanRuler = '천왕성 (Uranus)'; tarotCard = '소드 10 (Ten of Swords)';
                decanMeaning = '생각의 극단에서 오래된 속박을 완전히 끝마치고 마침내 피어오르는 맑은 여명의 기운';
            }
        } else if (zod.eng === 'Cancer') {
            if (day >= 21 && day <= 30) {
                decanNum = 1; decanRange = '6월 21일 ~ 6월 30일'; decanRuler = '달 (Moon)'; tarotCard = '컵 2 (Two of Cups)';
                decanMeaning = '서로의 감정을 따스하게 비추며 연결되는 순수하고 깊은 영혼의 우정과 사랑의 기운';
            } else if (day >= 1 && day <= 11) {
                decanNum = 2; decanRange = '7월 1일 ~ 7월 11일'; decanRuler = '명왕성 (Pluto)'; tarotCard = '컵 3 (Three of Cups)';
                decanMeaning = '감정의 물결을 함께 즐기고 축하하며 공동체의 소속감과 친밀함을 키우는 축복의 기운';
            } else {
                decanNum = 3; decanRange = '7월 12일 ~ 7월 22일'; decanRuler = '해왕성 (Neptune)'; tarotCard = '컵 4 (Four of Cups)';
                decanMeaning = '익숙함 속에서 피어오르는 내면의 권태를 알아채고 고요히 새로운 영적 계시를 기다리는 수용적 기운';
            }
        } else if (zod.eng === 'Leo') {
            if ((day >= 23 && day <= 31 && month === 7) || (day === 1 && month === 8)) {
                decanNum = 1; decanRange = '7월 23일 ~ 8월 1일'; decanRuler = '태양 (Sun)'; tarotCard = '완드 5 (Five of Wands)';
                decanMeaning = '스스로의 존재감을 과시하고 열정적으로 자아를 표현하려는 역동적인 화염의 기운';
            } else if (day >= 2 && day <= 11) {
                decanNum = 2; decanRange = '8월 2일 ~ 8월 11일'; decanRuler = '목성 (Jupiter)'; tarotCard = '완드 6 (Six of Wands)';
                decanMeaning = '많은 지지와 신뢰를 얻으며 승리의 개선문을 통과하는 당당하고 명예로운 지도자의 기운';
            } else {
                decanNum = 3; decanRange = '8월 12일 ~ 8월 22일'; decanRuler = '화성 (Mars)'; tarotCard = '완드 7 (Seven of Wands)';
                decanMeaning = '주변의 도전과 압박 속에서도 흔들림 없이 자신만의 신념을 홀로 수호해내는 강건한 투지의 기운';
            }
        } else if (zod.eng === 'Virgo') {
            if ((day >= 23 && day <= 31 && month === 8) || (day === 1 && month === 9)) {
                decanNum = 1; decanRange = '8월 23일 ~ 9월 1일'; decanRuler = '수성 (Mercury)'; tarotCard = '펜타클 8 (Eight of Pentacles)';
                decanMeaning = '한 땀 한 땀 정성을 들이는 장인 정신처럼 끈기 있게 집중하여 기술을 단련하는 몰입의 기운';
            } else if (day >= 2 && day <= 11) {
                decanNum = 2; decanRange = '9월 2일 ~ 9월 11일'; decanRuler = '토성 (Saturn)'; tarotCard = '펜타클 9 (Nine of Pentacles)';
                decanMeaning = '자신만의 비밀 정원에서 풍요롭고 독자적인 열매를 맺은 주체적이고 고상한 자립의 기운';
            } else {
                decanNum = 3; decanRange = '9월 12일 ~ 9월 22일'; decanRuler = '금성 (Venus)'; tarotCard = '펜타클 10 (Ten of Pentacles)';
                decanMeaning = '시간의 역사를 거쳐 완성된 전통과 가족의 단단한 울타리, 물질적 상속의 안정적 기운';
            }
        } else if (zod.eng === 'Libra') {
            if ((day >= 23 && day <= 30 && month === 9) || (day <= 2 && month === 10)) {
                decanNum = 1; decanRange = '9월 23일 ~ 10월 2일'; decanRuler = '금성 (Venus)'; tarotCard = '소드 2 (Two of Swords)';
                decanMeaning = '서로 상충하는 조건 속에서 마음의 눈을 감고 고요한 균형과 휴전을 추구하는 중재의 기운';
            } else if (day >= 3 && day <= 12) {
                decanNum = 2; decanRange = '10월 3일 ~ 10월 12일'; decanRuler = '수성 (Mercury)'; tarotCard = '소드 3 (Three of Swords)';
                decanMeaning = '생각의 예리한 분석력으로 아픈 진실을 직시하고 내면을 정화하는 차가운 지성의 기운';
            } else {
                decanNum = 3; decanRange = '10월 13일 ~ 10월 22일'; decanRuler = '토성 (Saturn)'; tarotCard = '소드 4 (Four of Swords)';
                decanMeaning = '폭풍우가 걷히기 전 성당 안에서 조용히 칼을 내려놓고 심신을 수양하는 고요한 은둔의 기운';
            }
        } else if (zod.eng === 'Scorpio') {
            if ((day >= 23 && day <= 31 && month === 10) || (day === 1 && month === 11)) {
                decanNum = 1; decanRange = '10월 23일 ~ 11월 1일'; decanRuler = '명왕성 (Pluto)'; tarotCard = '컵 5 (Five of Cups)';
                decanMeaning = '흘러간 감정에 대한 상실감을 애도하고, 뒤에 남은 진짜 희망을 복원하는 깊은 변형의 기운';
            } else if (day >= 2 && day <= 11) {
                decanNum = 2; decanRange = '11월 2일 ~ 11월 11일'; decanRuler = '해왕성 (Neptune)'; tarotCard = '컵 6 (Six of Cups)';
                decanMeaning = '마치 어린 시절의 선물처럼 순수한 기억과 예전의 관계로부터 따뜻한 치유를 길어 올리는 영혼의 기운';
            } else {
                decanNum = 3; decanRange = '11월 12일 ~ 11월 21일'; decanRuler = '화성 (Mars)'; tarotCard = '컵 7 (Seven of Cups)';
                decanMeaning = '무수한 감정적 환상과 신비로운 길 속에서 진실한 하나의 영적 가치를 찾아내려는 직관의 기운';
            }
        } else if (zod.eng === 'Sagittarius') {
            if ((day >= 22 && day <= 30 && month === 11) || (day === 1 && month === 12)) {
                decanNum = 1; decanRange = '11월 22일 ~ 12월 1일'; decanRuler = '목성 (Jupiter)'; tarotCard = '완드 8 (Eight of Wands)';
                decanMeaning = '하늘을 가로지르는 여덟 개의 화살처럼 신속한 흐름과 기분 좋은 진전을 촉진하는 우주의 불꽃 기운';
            } else if (day >= 2 && day <= 11) {
                decanNum = 2; decanRange = '12월 2일 ~ 12월 11일'; decanRuler = '화성 (Mars)'; tarotCard = '완드 9 (Nine of Wands)';
                decanMeaning = '수많은 피로 속에서도 결승선을 눈앞에 두고 마지막 경계를 서며 버티어내는 의연한 의지력의 기운';
            } else {
                decanNum = 3; decanRange = '12월 12일 ~ 12월 21일'; decanRuler = '태양 (Sun)'; tarotCard = '완드 10 (Ten of Wands)';
                decanMeaning = '무거운 책무와 열정의 무게를 끝까지 짊어지고 가 마침내 목표에 도달하려는 책임감의 기운';
            }
        }

        if (!decanRange) {
            decanNum = 1;
            decanRange = '해당 월 중반';
            decanRuler = zod.planet;
            tarotCard = '마이너 카드';
            decanMeaning = '자신의 별자리 특성과 기운이 내면에 깃드는 보편적인 흐름';
        }

        return {
            zodiac: zod,
            decanNum,
            decanRange,
            decanRuler,
            tarotCard,
            decanMeaning
        };
    }

    function getZodiacInfo(month, day) {
        return getZarInfo(month, day).zodiac;
    }

    function renderAstroZarChart(month, day) {
        const zarInfo = getZarInfo(month, day);
        const zodiac = zarInfo.zodiac;
        
        const zarDetailsContainer = document.getElementById('astro-zar-details');
        if (zarDetailsContainer) {
            zarDetailsContainer.innerHTML = `
                <div class="zar-info-card">
                    <div class="zar-title">${zodiac.symbol} ${zodiac.name} - 제${zarInfo.decanNum} 자르 (Decan)</div>
                    <div class="zar-detail-row">
                        <span class="zar-detail-label">생일 범위</span>
                        <span class="zar-detail-value">${zarInfo.decanRange}</span>
                    </div>
                    <div class="zar-detail-row">
                        <span class="zar-detail-label">자르 수호성</span>
                        <span class="zar-detail-value">${zarInfo.decanRuler}</span>
                    </div>
                    <div class="zar-detail-row">
                        <span class="zar-detail-label">대응 타로 카드</span>
                        <span class="zar-detail-value">${zarInfo.tarotCard}</span>
                    </div>
                    <div class="zar-card-connection">
                        <strong>자르의 흐름:</strong> ${zarInfo.decanMeaning}
                    </div>
                </div>
            `;
        }

        const zodiacsGrid = document.getElementById('all-zodiacs-grid');
        if (zodiacsGrid) {
            const list = [
                { name: '양자리', eng: 'Aries', symbol: '♈' },
                { name: '황소자리', eng: 'Taurus', symbol: '♉' },
                { name: '쌍둥이자리', eng: 'Gemini', symbol: '♊' },
                { name: '게자리', eng: 'Cancer', symbol: '♋' },
                { name: '사자자리', eng: 'Leo', symbol: '♌' },
                { name: '처녀자리', eng: 'Virgo', symbol: '♍' },
                { name: '천칭자리', eng: 'Libra', symbol: '♎' },
                { name: '전갈자리', eng: 'Scorpio', symbol: '♏' },
                { name: '사수자리', eng: 'Sagittarius', symbol: '♐' },
                { name: '염소자리', eng: 'Capricorn', symbol: '♑' },
                { name: '물병자리', eng: 'Aquarius', symbol: '♒' },
                { name: '물고기자리', eng: 'Pisces', symbol: '♓' }
            ];
            
            zodiacsGrid.innerHTML = '';
            list.forEach(z => {
                const div = document.createElement('div');
                div.className = 'zodiac-grid-item';
                
                const isUser = (z.eng.toLowerCase() === zodiac.eng.toLowerCase());
                const isAquarius = (z.eng.toLowerCase() === 'aquarius');
                
                if (isUser) div.classList.add('highlight-user');
                if (isAquarius) div.classList.add('highlight-aquarius');
                
                div.innerHTML = `
                    <span class="zodiac-symbol">${z.symbol}</span>
                    <span class="zodiac-name-ko">${z.name}</span>
                `;
                zodiacsGrid.appendChild(div);
            });
        }

        const aqBox = document.getElementById('aquarius-connection-box');
        if (aqBox) {
            let aqText = '';
            if (zodiac.eng.toLowerCase() === 'aquarius') {
                aqText = `
                    <i class="fa-solid fa-water" style="color: #00e5ff; font-size: 1rem; margin-right: 4px;"></i>
                    <strong>물병자리 시대의 각성:</strong> 당신은 바로 이 시대를 관통하는 주인공인 물병자리입니다! 
                    현재 우주가 진입한 <strong>물병자리 시대(Age of Aquarius)</strong>의 중심 원초적 기운(천왕성의 혁신과 수성의 이성)이 
                    당신의 영적 아우라와 완전하게 일치하여, 모든 리딩에서 강력한 개척적 계시를 부여받습니다.
                `;
            } else {
                aqText = `
                    <i class="fa-solid fa-water" style="color: #00e5ff; font-size: 1rem; margin-right: 4px;"></i>
                    <strong>물병자리 시대와의 링크:</strong> 현재 서양 점성술계는 물병자리 시대로 진입해 있습니다. 
                    당신의 태어난 별자리 <strong>${zodiac.name}</strong>은 물병자리의 자유롭고 혁신적인 바람 기운과 마주하고 있습니다. 
                    이번 타로 오라클 리딩에서는 물병자리의 주도성인 <em>혁신과 영적 각성</em> 에너지가 당신의 ${zodiac.element} 속성과 결합해 새로운 출로를 안내합니다.
                `;
            }
            aqBox.innerHTML = aqText;
        }
    }

    function updateZodiacDisplay() {
        const monthVal = document.getElementById('saju-month') ? parseInt(document.getElementById('saju-month').value) : 5;
        const dayVal = document.getElementById('saju-day') ? parseInt(document.getElementById('saju-day').value) : 15;
        
        const zarInfo = getZarInfo(monthVal, dayVal);
        const zodiac = zarInfo.zodiac;
        
        const display = document.getElementById('zodiac-name-display');
        if (display) {
            display.innerHTML = `생일: ${monthVal}월 ${dayVal}일 → <strong>${zodiac.symbol} ${zodiac.name}</strong> (${zodiac.element})`;
        }
        
        const counselingZodiacText = document.querySelector('.counseling-zodiac-text');
        if (counselingZodiacText) {
            counselingZodiacText.textContent = `${zodiac.symbol} ${zodiac.name} (${zodiac.element} 속성, 수호성: ${zodiac.planet})`;
        }

        renderAstroZarChart(monthVal, dayVal);
    }

    const spreadConfigs = {
        3: [
            { key: 'past', label: '과거 (Past)', icon: 'fa-moon', sub: '지나온 길과 원인' },
            { key: 'present', label: '현재 (Present)', icon: 'fa-sun', sub: '현재의 국면과 에너지' },
            { key: 'future', label: '미래 (Future)', icon: 'fa-star', sub: '다가올 흐름과 가능성' }
        ],
        4: [
            { key: 'past', label: '과거 (Past)', icon: 'fa-moon', sub: '지나온 길과 영향' },
            { key: 'present', label: '현재 (Present)', icon: 'fa-sun', sub: '현재 겪고 있는 핵심 상황' },
            { key: 'future', label: '미래 (Future)', icon: 'fa-star', sub: '가까운 시일 내의 흐름' },
            { key: 'advice', label: '최종 조언 (Final Advice)', icon: 'fa-wand-magic-sparkles', sub: '상황 극복을 위한 지침' }
        ],
        5: [
            { key: 'present', label: '현재 상황 (Current)', icon: 'fa-sun', sub: '지금 당신이 서 있는 곳' },
            { key: 'obstacle', label: '장애물 (Obstacle)', icon: 'fa-triangle-exclamation', sub: '극복해야 할 방해 요소' },
            { key: 'past', label: '과거의 영향 (Past)', icon: 'fa-moon', sub: '현재를 만든 이전의 영향' },
            { key: 'future', label: '미래의 발전 (Future)', icon: 'fa-star', sub: '점진적으로 전개될 상황' },
            { key: 'advice', label: '최종 조언 (Final Advice)', icon: 'fa-wand-magic-sparkles', sub: '우주가 주는 궁극적 지혜' }
        ],
        6: [
            { key: 'self', label: '본인의 내면 (Self)', icon: 'fa-user-astronaut', sub: '스스로 인지하는 영혼의 상태' },
            { key: 'environment', label: '주변 환경 (Environment)', icon: 'fa-people-group', sub: '외부적 조건과 타인의 시선' },
            { key: 'desire', label: '무의식적 갈망 (Desire)', icon: 'fa-heart', sub: '숨겨진 진정한 욕망과 목표' },
            { key: 'alternative', label: '해결 방안 (Alternative)', icon: 'fa-key', sub: '행동으로 옮겨야 할 열쇠' },
            { key: 'nearFuture', label: '가까운 미래 (Near Future)', icon: 'fa-hourglass-half', sub: '조만간 직면할 국면' },
            { key: 'outcome', label: '최종 결과 (Outcome)', icon: 'fa-trophy', sub: '스프레드가 가리키는 종착지' }
        ]
    };

    function renderSpreadSlots() {
        const count = parseInt(readingCardCountSelect.value) || 4;
        const config = spreadConfigs[count];
        
        spreadSlotsContainer.innerHTML = '';
        spreadSlotsContainer.className = `spread-slots cols-${count}`;
        
        config.forEach((item, index) => {
            const slotDiv = document.createElement('div');
            slotDiv.className = 'spread-slot';
            slotDiv.dataset.key = item.key;
            slotDiv.dataset.index = index;
            
            slotDiv.innerHTML = `
                <div class="slot-label">
                    ${item.label}
                    <span class="slot-sub">${item.sub}</span>
                </div>
                <div class="slot-card-holder">
                    <div class="slot-placeholder"><i class="fa-solid ${item.icon}"></i></div>
                </div>
            `;
            spreadSlotsContainer.appendChild(slotDiv);
        });
        
        interpretationPanel.classList.add('hidden');
        interpretationsListContainer.innerHTML = '';
        config.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'interpretation-item';
            itemDiv.id = `interpret-${item.key}`;
            itemDiv.innerHTML = `
                <h4 class="interpret-title">${item.label}</h4>
                <div class="interpret-card-name">-</div>
                <p class="interpret-text">카드를 뒤집으면 해설이 펼쳐집니다.</p>
            `;
            interpretationsListContainer.appendChild(itemDiv);
        });
        
        deepCounselingSection.classList.add('hidden');
        counselingExtraDrawZone.classList.add('hidden');
        counselingChatBox.innerHTML = `
            <div class="chat-message assistant" style="background: rgba(226,192,116,0.08); border-left: 4px solid var(--color-gold-light); padding: 12px 16px; border-radius: 4px; line-height: 1.6; color: #ebdfff;">
                <strong>타로 마스터 오라클:</strong><br>
                당신의 별자리 <span class="counseling-zodiac-text" style="color: #fff; font-weight: bold; text-shadow: 0 0 4px rgba(226,192,116,0.5);">-</span>의 기운과 셔플된 아카나의 점괘를 정밀하게 분석하여 첫 스프레드를 내렸습니다. 
                이 카드의 조합을 보며 현재 느끼는 마음의 갈등이나 상황, 특별히 궁금하신 부분을 저에게 구체적으로 답변해 주십시오. 당신의 대답에 기초하여 추가 오라클 계시를 드리고 필요한 추가 카드를 지시하겠습니다.
            </div>
        `;
        counselingTurn = 0;
        counselingState = 'idle';
        storyCardObj = null;
        storyCardUpright = true;
        finalCardObj = null;
        finalCardUpright = true;
        updateZodiacDisplay();
    }

    function startReading() {
        if (isShuffling) return;
        
        loadSavedCards();
        
        readingDeck = [...myCards];
        const count = parseInt(readingCardCountSelect.value) || 4;
        
        if (readingDeck.length < count) {
            showToast(`리딩을 진행하려면 최소 ${count}장 이상의 카드가 갤러리에 있어야 합니다!`, 'error');
            return;
        }

        isShuffling = true;
        shuffleDrawBtn.disabled = true;
        shuffleDrawBtn.textContent = '카드를 섞는 중...';
        resetReadingBtn.classList.add('hidden');
        
        slotsDrawn = 0;
        drawnCards = {};
        counselingTurn = 0;
        counselingState = 'idle';
        storyCardObj = null;
        storyCardUpright = true;
        finalCardObj = null;
        finalCardUpright = true;
        interpretationPanel.classList.add('hidden');
        deepCounselingSection.classList.add('hidden');
        counselingExtraDrawZone.classList.add('hidden');
        
        const holders = spreadSlotsContainer.querySelectorAll('.slot-card-holder');
        holders.forEach(holder => {
            holder.innerHTML = '<div class="slot-placeholder"><i class="fa-solid fa-circle-notch fa-spin"></i></div>';
            holder.className = 'slot-card-holder';
        });

        interactiveDeck.classList.add('gold-pulse');
        
        let shuffleCount = 0;
        playSound('shuffle');
        const interval = setInterval(() => {
            playSound('shuffle');
            shuffleCount++;
            if (shuffleCount >= 4) {
                clearInterval(interval);
                
                for (let i = readingDeck.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [readingDeck[i], readingDeck[j]] = [readingDeck[j], readingDeck[i]];
                }
                
                isShuffling = false;
                shuffleDrawBtn.disabled = false;
                shuffleDrawBtn.textContent = '카드 한 장씩 뽑기';
                interactiveDeck.classList.remove('gold-pulse');
                
                const config = spreadConfigs[count];
                holders.forEach((holder, index) => {
                    const item = config[index];
                    holder.innerHTML = `<div class="slot-placeholder"><i class="fa-solid ${item.icon}"></i></div>`;
                });
                
                showToast('덱 셔플 완료! 아래의 카드 덱을 클릭하여 순서대로 드로우하세요.');
            }
        }, 400);
    }

    function drawCard() {
        const count = parseInt(readingCardCountSelect.value) || 4;
        if (isShuffling || slotsDrawn >= count) return;
        if (readingDeck.length === 0) {
            showToast('리딩 시작 버튼을 먼저 눌러주세요!', 'error');
            return;
        }

        const config = spreadConfigs[count];
        const currentItem = config[slotsDrawn];
        const currentPosKey = currentItem.key;
        
        const slots = spreadSlotsContainer.querySelectorAll('.spread-slot');
        const currentSlot = slots[slotsDrawn];
        if (!currentSlot) return;
        
        const holder = currentSlot.querySelector('.slot-card-holder');
        const cardObj = readingDeck.pop();
        const isUpright = Math.random() > 0.5;
        
        drawnCards[currentPosKey] = {
            card: cardObj,
            isUpright: isUpright
        };
        
        const deckRect = interactiveDeck.getBoundingClientRect();
        const holderRect = holder.getBoundingClientRect();
        const deltaX = deckRect.left - holderRect.left;
        const deltaY = deckRect.top - holderRect.top;
        
        holder.innerHTML = `
            <div class="card-3d draw-animation-class flipped" style="--start-x: ${deltaX}px; --start-y: ${deltaY}px;">
                <div class="card-face card-back">
                    <div class="back-border-decor"></div>
                    <div class="back-design">
                        <div class="back-center-mandala">
                            <i class="fa-solid fa-compass logo-icon-back"></i>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        playSound('flip');

        setTimeout(() => {
            holder.className = 'slot-card-holder active-card';
            holder.innerHTML = `
                <div class="card-3d flipped" id="drawn-card-${currentPosKey}">
                    <!-- FRONT -->
                    <div class="card-face card-front ${cardObj.borderClass} ${cardObj.themeClass} ${isUpright ? '' : 'reversed-rotation'}">
                        <div class="border-decor-layer"></div>
                        <div class="card-content">
                            <div class="card-top-header">
                                <span class="card-number-text">${cardObj.number}</span>
                            </div>
                            <div class="card-art-container">
                                <img src="${cardObj.illustSrc}" alt="${cardObj.title}">
                                <div class="foil-glare"></div>
                            </div>
                            <div class="card-info-footer">
                                <h3 class="card-title-text">${cardObj.title}</h3>
                                <span class="card-type-text">${cardObj.type}</span>
                            </div>
                        </div>
                    </div>
                    <!-- BACK -->
                    <div class="card-face card-back">
                        <div class="back-border-decor"></div>
                        <div class="back-design">
                            <div class="back-center-mandala">
                                <i class="fa-solid fa-compass logo-icon-back"></i>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            const cardEl = holder.querySelector('.card-3d');
            cardEl.addEventListener('click', () => {
                if (cardEl.classList.contains('flipped')) {
                    cardEl.classList.remove('flipped');
                    playSound('bell');
                    revealInterpretation(currentPosKey);
                    checkAllCardsFlipped();
                }
            });
            
            slotsDrawn++;
            
            if (slotsDrawn >= count) {
                shuffleDrawBtn.disabled = false;
                shuffleDrawBtn.textContent = '리딩 완료';
                shuffleDrawBtn.classList.add('hidden');
                resetReadingBtn.classList.remove('hidden');
            }
        }, 1100);
    }

    function revealInterpretation(position) {
        const data = drawnCards[position];
        if (!data) return;
        
        interpretationPanel.classList.remove('hidden');
        
        const interpretBlock = document.getElementById(`interpret-${position}`);
        if (!interpretBlock) return;
        
        interpretBlock.classList.add('active-glow');
        
        const directionText = data.isUpright ? '정방향' : '역방향';
        const directionClass = data.isUpright ? 'badge-upright' : 'badge-reversed';
        const icon = data.isUpright ? 'fa-arrow-up' : 'fa-arrow-down';
        const meaningText = data.isUpright ? data.card.meaningUpright : data.card.meaningReversed;
        
        interpretBlock.querySelector('.interpret-card-name').innerHTML = `
            ${data.card.title} 
            <span class="badge ${directionClass}"><i class="fa-solid ${icon}"></i> ${directionText}</span>
        `;
        
        interpretBlock.querySelector('.interpret-text').innerHTML = `
            <strong>키워드:</strong> ${meaningText}<br><br>
            <strong>해석:</strong> ${data.card.description}
        `;
    }

    function checkAllCardsFlipped() {
        const count = parseInt(readingCardCountSelect.value) || 4;
        const config = spreadConfigs[count];
        
        let allFlipped = true;
        config.forEach(item => {
            const cardEl = spreadSlotsContainer.querySelector(`#drawn-card-${item.key}`);
            if (!cardEl || cardEl.classList.contains('flipped')) {
                allFlipped = false;
            }
        });
        
        if (allFlipped && slotsDrawn === count) {
            deepCounselingSection.classList.remove('hidden');
            setTimeout(() => {
                deepCounselingSection.scrollIntoView({ behavior: 'smooth' });
            }, 300);
            
            counselingState = 'awaiting_concern';
            updateZodiacDisplay();
            updateCounselingActions();
        }
    }

    function appendChatMessage(sender, htmlContent) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}`;
        
        if (sender === 'assistant') {
            messageDiv.style.background = 'rgba(226,192,116,0.08)';
            messageDiv.style.borderLeft = '4px solid var(--color-gold-light)';
            messageDiv.style.padding = '12px 16px';
            messageDiv.style.borderRadius = '4px';
            messageDiv.style.lineHeight = '1.6';
            messageDiv.style.color = '#ebdfff';
            messageDiv.innerHTML = `<strong>타로 마스터 오라클:</strong><br>${htmlContent}`;
        } else {
            messageDiv.style.background = 'rgba(255, 255, 255, 0.05)';
            messageDiv.style.borderRight = '4px solid #80cbc4';
            messageDiv.style.padding = '12px 16px';
            messageDiv.style.borderRadius = '4px';
            messageDiv.style.lineHeight = '1.6';
            messageDiv.style.color = '#fff';
            messageDiv.style.alignSelf = 'flex-end';
            messageDiv.style.width = 'fit-content';
            messageDiv.style.maxWidth = '85%';
            messageDiv.innerHTML = `<strong>나:</strong><br>${htmlContent}`;
        }
        
        counselingChatBox.appendChild(messageDiv);
        counselingChatBox.scrollTop = counselingChatBox.scrollHeight;
    }

    function updateCounselingActions() {
        if (counselingState === 'awaiting_story_draw') {
            counselingExtraDrawZone.classList.remove('hidden');
            counselingExtraDrawZone.innerHTML = `
                <p style="color: var(--color-gold-light); font-size: 0.9rem; font-weight: 500; margin-bottom: 14px; line-height: 1.5;">
                    당신의 별자리 기운과 자르의 흐름을 연결했습니다.<br>
                    고민의 깊이를 탐색할 <strong>이야기 카드 (Story Card)</strong>를 드로우해 주십시오.
                </p>
                <button id="counseling-story-draw-btn" class="primary-btn gold-pulse" style="display: inline-flex; align-items: center; gap: 8px;">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> 이야기 카드 드로우
                </button>
            `;
            document.getElementById('counseling-story-draw-btn').addEventListener('click', drawStoryCard);
        } else if (counselingState === 'awaiting_story_redraw') {
            counselingExtraDrawZone.classList.remove('hidden');
            counselingExtraDrawZone.innerHTML = `
                <p style="color: #b2dfdb; font-size: 0.9rem; font-weight: 500; margin-bottom: 14px; line-height: 1.5;">
                    카드의 흐름을 원치 않으시거나 현실과 불일치하다고 여기시는군요.<br>
                    자르의 기운을 재조정하여 기존 이야기 카드를 대체 드로우합니다.
                </p>
                <button id="counseling-story-redraw-btn" class="secondary-btn" style="display: inline-flex; align-items: center; gap: 8px; border-color: #80cbc4; color: #80cbc4;">
                    <i class="fa-solid fa-rotate"></i> 이야기 카드 다시 뽑기 (Redraw)
                </button>
            `;
            document.getElementById('counseling-story-redraw-btn').addEventListener('click', redrawStoryCard);
        } else if (counselingState === 'awaiting_final_draw') {
            counselingExtraDrawZone.classList.remove('hidden');
            counselingExtraDrawZone.innerHTML = `
                <p style="color: var(--color-gold-light); font-size: 0.9rem; font-weight: 500; margin-bottom: 14px; line-height: 1.5;">
                    이 성찰을 매듭짓고 당신의 길을 인도해줄 최후의 열쇠,<br>
                    <strong>최종 조언 카드 (Final Advice Card)</strong>를 드로우해 주십시오.
                </p>
                <button id="counseling-final-draw-btn" class="primary-btn gold-pulse" style="display: inline-flex; align-items: center; gap: 8px;">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> 최종 조언 카드 드로우
                </button>
            `;
            document.getElementById('counseling-final-draw-btn').addEventListener('click', drawFinalCard);
        } else {
            counselingExtraDrawZone.classList.add('hidden');
            counselingExtraDrawZone.innerHTML = '';
        }
    }

    function renderMysticCardMarkup(cardObj, isUpright, directionText) {
        return `
            <div style="display: flex; gap: 15px; margin: 15px 0; background: rgba(0,0,0,0.4); padding: 12px; border-radius: 8px; border: 1px solid rgba(226,192,116,0.2); align-items: center; max-width: 400px; animation: fadeIn 0.4s ease;">
                <div style="width: 70px; height: 115px; flex-shrink: 0; position: relative; border-radius: 4px; overflow: hidden;" class="${cardObj.borderClass} ${cardObj.themeClass}">
                    <div style="width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: space-between; padding: 4px; box-sizing: border-box; transform: ${isUpright ? 'none' : 'rotate(180deg)'};">
                        <span style="font-size: 0.6rem; color: var(--color-gold-light); font-weight: bold; font-family: 'Cinzel', serif;">${cardObj.number}</span>
                        <img src="${cardObj.illustSrc}" style="width: 100%; max-height: 50px; object-fit: contain; margin: 2px 0;">
                        <h4 style="font-size: 0.6rem; text-align: center; margin: 0; color: #fff; text-shadow: 0 0 2px #000; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${cardObj.title}</h4>
                    </div>
                </div>
                <div>
                    <h4 style="color: var(--color-gold); margin: 0 0 4px 0; font-size: 0.95rem;">${cardObj.title} <span class="badge ${isUpright ? 'badge-upright' : 'badge-reversed'}" style="font-size: 0.7rem; padding: 2px 6px;">${directionText}</span></h4>
                    <p style="margin: 0; font-size: 0.8rem; color: var(--color-text-muted); line-height: 1.4;">
                        <strong>키워드:</strong> ${isUpright ? cardObj.meaningUpright : cardObj.meaningReversed}
                    </p>
                </div>
            </div>
        `;
    }

    function drawStoryCard() {
        if (readingDeck.length === 0) {
            showToast('남은 타로 카드가 없습니다. 리딩을 다시 시작하십시오.', 'error');
            return;
        }
        
        storyCardObj = readingDeck.pop();
        storyCardUpright = Math.random() > 0.5;
        
        playSound('shuffle');
        
        setTimeout(() => {
            playSound('bell');
            
            const directionText = storyCardUpright ? '정방향' : '역방향';
            const cardMarkup = renderMysticCardMarkup(storyCardObj, storyCardUpright, directionText);
            
            counselingState = 'awaiting_story_feedback';
            updateCounselingActions();
            
            const monthVal = document.getElementById('saju-month') ? parseInt(document.getElementById('saju-month').value) : 5;
            const dayVal = document.getElementById('saju-day') ? parseInt(document.getElementById('saju-day').value) : 15;
            const zarInfo = getZarInfo(monthVal, dayVal);
            const zodiac = zarInfo.zodiac;
            
            const desc = storyCardUpright ? storyCardObj.meaningUpright : storyCardObj.meaningReversed;
            
            const explanation = `
                당신의 질문과 연계하여 드로우된 이야기 카드는 <strong>${storyCardObj.title} (${directionText})</strong> 입니다.<br><br>
                ${cardMarkup}
                이 아카나가 전하는 본질적 조언은 <em>"${desc}"</em>입니다. 
                현재 서양 점성술의 <strong>${zodiac.name} (${zodiac.element} 속성)</strong> 기운과 수호성인 <strong>${zodiac.planet}</strong>의 힘이 
                이 아카나의 주도적 흐름과 얽히면서, 당신의 삶에 중요한 영적 대화가 일어나고 있음을 암시합니다.<br><br>
                이 카드가 의미하는 바가 당신이 안고 계신 상황이나 본심을 잘 드러내고 있습니까? 
                <strong>카드가 잘 맞는다면 수락(예: '맞는 것 같아요', '좋습니다')을, 마음에 안 들거나 맞지 않는다고 느낀다면 다른 의견(예: '다시 뽑아줘', '마음에 안 들어')을</strong> 아래 입력란에 편하게 작성하여 보내주십시오.
            `;
            
            appendChatMessage('assistant', explanation);
        }, 800);
    }

    function redrawStoryCard() {
        if (readingDeck.length === 0) {
            showToast('남은 타로 카드가 없습니다. 리딩을 다시 시작하십시오.', 'error');
            return;
        }
        
        storyCardObj = readingDeck.pop();
        storyCardUpright = Math.random() > 0.5;
        
        playSound('shuffle');
        
        setTimeout(() => {
            playSound('bell');
            
            const directionText = storyCardUpright ? '정방향' : '역방향';
            const cardMarkup = renderMysticCardMarkup(storyCardObj, storyCardUpright, directionText);
            
            counselingState = 'awaiting_final_draw';
            updateCounselingActions();
            
            const desc = storyCardUpright ? storyCardObj.meaningUpright : storyCardObj.meaningReversed;
            
            const explanation = `
                당신의 요청에 맞춰 이야기 카드를 완전히 교체하여 새롭게 다시 뽑았습니다.<br>
                새로 안착한 이야기 카드는 <strong>${storyCardObj.title} (${directionText})</strong> 입니다.<br><br>
                ${cardMarkup}
                이 카드는 당신의 거부/재추출 요청에 담긴 내적 수용도와 자르의 진동을 재조율한 결과물입니다. 
                이 아카나가 품은 핵심 의미는 <em>"${desc}"</em> 입니다. 
                어둠이 걷히고 흐름이 좀 더 자연스럽게 당신의 내면과 동조되기 시작했을 것입니다.<br><br>
                이제 이 정돈된 흐름 위에서 리딩의 대미를 장식할 최후의 영적 조언인 **[최종 조언 카드]**를 드러낼 준비가 끝났습니다. 아래 버튼을 클릭하십시오.
            `;
            
            appendChatMessage('assistant', explanation);
        }, 800);
    }

    function drawFinalCard() {
        if (readingDeck.length === 0) {
            showToast('남은 타로 카드가 없습니다. 리딩을 다시 시작하십시오.', 'error');
            return;
        }
        
        finalCardObj = readingDeck.pop();
        finalCardUpright = Math.random() > 0.5;
        
        playSound('shuffle');
        
        setTimeout(() => {
            playSound('bell');
            
            const directionText = finalCardUpright ? '정방향' : '역방향';
            const cardMarkup = renderMysticCardMarkup(finalCardObj, finalCardUpright, directionText);
            
            counselingState = 'completed';
            updateCounselingActions();
            
            const monthVal = document.getElementById('saju-month') ? parseInt(document.getElementById('saju-month').value) : 5;
            const dayVal = document.getElementById('saju-day') ? parseInt(document.getElementById('saju-day').value) : 15;
            const zarInfo = getZarInfo(monthVal, dayVal);
            const zodiac = zarInfo.zodiac;
            
            const explanation = `
                최종 수호 오라클로부터 궁극의 계시가 내렸습니다.<br>
                당신의 길을 완결해줄 최종 조언 카드는 <strong>${finalCardObj.title} (${directionText})</strong> 입니다.<br><br>
                ${cardMarkup}
                
                <strong>[오라클의 최종 종합 조언]</strong><br>
                "${finalCardObj.description}"<br><br>
                
                <strong>[영적 진단 및 종합 해석]</strong><br>
                당신의 탄생 별자리 <strong>${zodiac.name}</strong>(${zodiac.element} 속성)과 서양 데칸 자르(수호성: <strong>${zarInfo.decanRuler}</strong>)의 기배열은 
                최종 오라클 카드인 <strong>${finalCardObj.title}</strong>의 에너지와 얽히며 강력한 명료함을 드러냅니다. 
                이야기 카드가 예견한 갈등과 성찰이 이 최종 카드의 <em>"${finalCardUpright ? finalCardObj.meaningUpright : finalCardObj.meaningReversed}"</em>을 향해 수렴하며, 
                당신이 현실에서 취해야 할 최적의 행동 노선과 내적 조율 방안을 제시하고 있습니다.<br><br>
                
                우주의 속삭임을 마음 깊숙이 보존하십시오. 더 깊은 계시를 원하신다면 언제든 덱을 다시 섞어 리딩을 개시해 주십시오.
            `;
            
            appendChatMessage('assistant', explanation);
        }, 1000);
    }

    function handleSendCounseling() {
        const text = counselingUserInput.value.trim();
        if (!text) return;
        
        counselingUserInput.value = '';
        appendChatMessage('user', text);
        
        playSound('flip');
        
        setTimeout(() => {
            if (counselingState === 'awaiting_concern') {
                counselingState = 'awaiting_story_draw';
                updateCounselingActions();
                
                const monthVal = document.getElementById('saju-month') ? parseInt(document.getElementById('saju-month').value) : 5;
                const dayVal = document.getElementById('saju-day') ? parseInt(document.getElementById('saju-day').value) : 15;
                const zarInfo = getZarInfo(monthVal, dayVal);
                const zodiac = zarInfo.zodiac;
                
                const reply = `
                    당신의 고민인 <em>"${text}"</em>에 귀를 기울였습니다.<br>
                    당신의 수호성인 <strong>${zodiac.planet}</strong>와 황도 12궁 중 <strong>${zodiac.name} (${zodiac.element})</strong>의 흐름, 
                    그리고 탄생 자르의 배정이 당신의 마음에 미치는 영적 긴장 상태를 해소하기 위해 **이야기 카드(Story Card)**를 소환하겠습니다.<br><br>
                    아래 버튼을 눌러 이 고민을 비출 이야기 카드를 뽑아 주십시오.
                `;
                appendChatMessage('assistant', reply);
                playSound('bell');
            } 
            else if (counselingState === 'awaiting_story_feedback') {
                const isNegative = /다시|바꿔|교체|아니|틀려|싫어|마음에 안|마음 안|바꿔줘|다시뽑|다시 뽑|redraw|change|no|bad|replace|another/i.test(text);
                
                if (isNegative) {
                    counselingState = 'awaiting_story_redraw';
                    updateCounselingActions();
                    
                    const reply = `
                        당신의 답변 <em>"${text}"</em>을 들으니 카드가 제시한 방향과 내적으로 아직 조율이 덜 끝났음을 알 수 있습니다.<br>
                        이 기운의 엇갈림을 바로잡고자 기존의 이야기 카드를 거두고 다시 추출(Redraw)하도록 덱에 허락을 구하겠습니다.<br><br>
                        아래 버튼을 눌러 이야기 카드를 다시 드로우해 주십시오.
                    `;
                    appendChatMessage('assistant', reply);
                    playSound('bell');
                } else {
                    counselingState = 'awaiting_final_draw';
                    updateCounselingActions();
                    
                    const reply = `
                        당신의 답변 <em>"${text}"</em>에서 카드와의 깊은 동조가 일어났음을 확인했습니다.<br>
                        흐름이 안정되어 우주의 지혜를 완전히 받아들이고 계시므로, 이제 이 리딩을 종결하고 당신의 가슴속 질문에 종지부를 찍어줄 **최종 조언 카드**로 나아가겠습니다.<br><br>
                        아래 버튼을 눌러 최종 조언 카드를 뽑으십시오.
                    `;
                    appendChatMessage('assistant', reply);
                    playSound('bell');
                }
            } 
            else {
                const reply = `지금은 카드를 드로우할 때입니다. 아래의 버튼을 누르고 진행해 주십시오.`;
                appendChatMessage('assistant', reply);
                playSound('bell');
            }
        }, 1200);
    }

    // Bind triggers for reading
    shuffleDrawBtn.addEventListener('click', () => {
        if (shuffleDrawBtn.textContent.includes('셔플')) {
            startReading();
        } else {
            drawCard();
        }
    });

    interactiveDeck.addEventListener('click', () => {
        const count = parseInt(readingCardCountSelect.value) || 4;
        if (isShuffling || slotsDrawn >= count) return;
        if (slotsDrawn === 0 && readingDeck.length === 0) {
            startReading();
        } else {
            drawCard();
        }
    });

    resetReadingBtn.addEventListener('click', () => {
        resetReadingBtn.classList.add('hidden');
        shuffleDrawBtn.classList.remove('hidden');
        shuffleDrawBtn.disabled = false;
        shuffleDrawBtn.textContent = '덱 셔플하고 리딩 시작';
        slotsDrawn = 0;
        drawnCards = {};
        counselingTurn = 0;
        interpretationPanel.classList.add('hidden');
        
        renderSpreadSlots();
    });

    readingCardCountSelect.addEventListener('change', renderSpreadSlots);

    sendCounselingBtn.addEventListener('click', handleSendCounseling);
    
    counselingUserInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendCounseling();
        }
    });

    // --- SAJU & TAROT FUSION LOGIC ---

    const fallbackCards = [
        {
            id: 'fallback-fool',
            number: '0',
            title: '광대 (The Fool)',
            type: 'Major Arcana',
            borderClass: 'border-minimal-celestial',
            themeClass: 'theme-cosmic-blue',
            illustSrc: 'assets/illustration_eye.png',
            meaningUpright: '모험, 자유, 새로운 시작, 순수',
            meaningReversed: '무모함, 무책임, 계획 없음, 불안정',
            description: '광대 카드는 미지의 세계를 향해 나아가는 순수한 여행자를 상징합니다. 두려움 없는 도전과 무한한 가능성을 가리킵니다.',
            isDefault: true
        },
        {
            id: 'fallback-magician',
            number: 'I',
            title: '마법사 (The Magician)',
            type: 'Major Arcana',
            borderClass: 'border-gold-filigree',
            themeClass: 'theme-midnight-violet',
            illustSrc: 'assets/illustration_eye.png',
            meaningUpright: '창조력, 자신감, 주도성, 능력 발휘',
            meaningReversed: '의지 부족, 계획 지연, 재능의 남용',
            description: '마법사 카드는 자신의 기술과 도구를 마음껏 부리는 창조자를 뜻합니다. 탁월한 의사소통과 행동력으로 일을 성취함을 알립니다.',
            isDefault: true
        },
        {
            id: 'fallback-highpriestess',
            number: 'II',
            title: '여사제 (The High Priestess)',
            type: 'Major Arcana',
            borderClass: 'border-silver-stars',
            themeClass: 'theme-cosmic-blue',
            illustSrc: 'assets/illustration_moon.png',
            meaningUpright: '직관, 지혜, 내면의 비밀, 객관성',
            meaningReversed: '표면적 지식, 편견, 이기심, 숨겨진 불만',
            description: '여사제 카드는 침묵 속에서 직관의 소리를 듣는 비밀스러운 여성을 상징합니다. 겉보기와 다른 숨겨진 진실을 꿰뚫어 보세요.',
            isDefault: true
        },
        {
            id: 'fallback-empress',
            number: 'III',
            title: '여황제 (The Empress)',
            type: 'Major Arcana',
            borderClass: 'border-mystic-ivy',
            themeClass: 'theme-soft-peach',
            illustSrc: 'assets/illustration_sun.png',
            meaningUpright: '풍요, 번창, 대자연의 생명력, 예술적 재능',
            meaningReversed: '정체, 과보호, 의존성, 낭비벽',
            description: '여황제 카드는 대지와 풍요를 지배하는 번영의 상징입니다. 일과 인간관계 모두에서 비옥한 결실을 거두게 될 것을 의미합니다.',
            isDefault: true
        },
        {
            id: 'fallback-emperor',
            number: 'IV',
            title: '황제 (The Emperor)',
            type: 'Major Arcana',
            borderClass: 'border-gold-filigree',
            themeClass: 'theme-crimson-dawn',
            illustSrc: 'assets/illustration_sun.png',
            meaningUpright: '리더십, 권위, 질서, 확고한 기반',
            meaningReversed: '독단적 권위, 비유연함, 통제 상실',
            description: '황제 카드는 질서와 규칙을 세우는 아버지이자 통치자입니다. 책임감 있고 체계적인 리더십으로 상황을 완벽하게 주도하십시오.',
            isDefault: true
        },
        {
            id: 'fallback-hierophant',
            number: 'V',
            title: '교황 (The Hierophant)',
            type: 'Major Arcana',
            borderClass: 'border-minimal-celestial',
            themeClass: 'theme-emerald-night',
            illustSrc: 'assets/illustration_star.png',
            meaningUpright: '가르침, 전통, 동맹, 영적 멘토링',
            meaningReversed: '정통성에 대한 반항, 비전통적 사상, 조언 무시',
            description: '교황 카드는 도덕적 가치와 영적인 전통을 중개하는 조력자를 의미합니다. 현명한 지혜를 경청하거나 멘토를 만날 기회입니다.',
            isDefault: true
        },
        {
            id: 'fallback-lovers',
            number: 'VI',
            title: '연인 (The Lovers)',
            type: 'Major Arcana',
            borderClass: 'border-silver-stars',
            themeClass: 'theme-soft-peach',
            illustSrc: 'assets/illustration_star.png',
            meaningUpright: '화합, 조화, 관계의 성립, 매혹적인 결합',
            meaningReversed: '불화, 부조화, 관계의 갈등, 잘못된 선택',
            description: '연인 카드는 마음과 마음이 결합하며 진실된 관계를 맺음을 의미합니다. 선택의 기로에서 마음에 이끌리는 판단을 가리키기도 합니다.',
            isDefault: true
        }
    ];

    // Deterministic Seed-based PRNG Algorithms
    function cyrb128(str) {
        let h1 = 1779033703, h2 = 3024733165, h3 = 3362454305, h4 = 50249321;
        for (let i = 0, k; i < str.length; i++) {
            k = str.charCodeAt(i);
            h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
            h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
            h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
            h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
        }
        h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
        h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
        h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
        h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
        return [(h1^h2^h3^h4)>>>0, (h2^h1)>>>0, (h3^h1)>>>0, (h4^h1)>>>0];
    }

    function mulberry32(a) {
        return function() {
            let t = a += 0x6D2B79F5;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        }
    }

    const stemChars = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const stemHangul = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
    const branchChars = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    const branchHangul = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

    const stemElements = [
        'wood', 'wood', // 甲, 乙
        'fire', 'fire', // 丙, 丁
        'earth', 'earth', // 戊, 己
        'metal', 'metal', // 庚, 辛
        'water', 'water'  // 壬, 癸
    ];

    const branchElements = [
        'water', // 子 (0)
        'earth', // 丑 (1)
        'wood',  // 寅 (2)
        'wood',  // 卯 (3)
        'earth', // 辰 (4)
        'fire',  // 巳 (5)
        'fire',  // 午 (6)
        'earth', // 未 (7)
        'metal', // 申 (8)
        'metal', // 酉 (9)
        'earth', // 戌 (10)
        'water'  // 亥 (11)
    ];

    // Comprehensive 64 I-Ching Hexagram Dataset
    const ichingHexagrams = [
        { name: "중지곤 (重地坤)", hanja: "坤爲地", symbol: "000000", desc: "넓고 두터운 대지처럼 만물을 포용하고 유순하게 따를 때 비로소 가장 큰 결실을 맺습니다." },
        { name: "지뢰복 (地雷復)", hanja: "地雷復", symbol: "000001", desc: "어두운 땅속에서 하나의 양기가 다시 피어나듯, 길었던 시련을 극복하고 마침내 회복과 희망이 시작됩니다." },
        { name: "지수사 (地水師)", hanja: "地水師", symbol: "000010", desc: "땅속에 거대한 군사가 감춰진 형상으로, 확고한 질서와 공명정대한 리더십으로 난국을 헤쳐가야 합니다." },
        { name: "지택림 (地澤臨)", hanja: "地澤臨", symbol: "000011", desc: "높은 곳에서 맑은 연못을 굽어보듯 군주의 지위에 오르는 형세로, 운이 크게 트이나 자만은 절대 금물입니다." },
        { name: "지산겸 (地山謙)", hanja: "地山謙", symbol: "000100", desc: "높은 산이 스스로 낮추어 대지 아래 엎드린 형상입니다. 겸손할수록 만인의 존경을 받으며 안전합니다." },
        { name: "지화명이 (地火明夷)", hanja: "地火明夷", symbol: "000101", desc: "찬란한 태양이 깊은 땅속으로 들어가 빛을 감추었습니다. 고난의 시기이나 내면의 의지와 지혜를 간직하세요." },
        { name: "지풍승 (地風升)", hanja: "地風升", symbol: "000110", desc: "나무가 어두운 땅을 뚫고 하늘을 향해 높이 솟구치듯, 오랜 노력이 결실을 맺어 점진적으로 크게 도약합니다." },
        { name: "지천태 (地天泰)", hanja: "地天泰", symbol: "000111", desc: "하늘의 맑은 기운은 오르고 땅의 두터운 기운이 내려와 화합하니, 가정이 평화롭고 매사가 순조로운 대평화의 괘입니다." },
        { name: "산지박 (山地剝)", hanja: "山地剝", symbol: "001000", desc: "높은 산이 비바람에 깎여나가 허물어지는 형세입니다. 새로운 사업을 삼가고 현상을 지키며 자중해야 합니다." },
        { name: "산뢰이 (山雷頤)", hanja: "山雷頤", symbol: "001001", desc: "턱을 움직여 음식을 먹고 말하는 형상입니다. 올바른 지식으로 자신을 기르고 타인을 양육하는 가르침이 필요합니다." },
        { name: "산수몽 (山수몽)", hanja: "山水蒙", symbol: "001010", desc: "깊은 안개 속에 산이 가려져 길을 잃은 아이의 모습입니다. 조급히 나서지 말고 현명한 스승의 가르침을 따르십시오." },
        { name: "산택손 (山澤損)", hanja: "山澤損", symbol: "001011", desc: "아래의 연못을 파내어 산을 높이는 형상입니다. 당장은 손해를 보는 듯해도 신용을 얻어 장차 큰 보답으로 돌아옵니다." },
        { name: "중산간 (重山艮)", hanja: "艮爲山", symbol: "001100", desc: "첩첩산중이 앞길을 막아서서 멈추어 서는 상입니다. 무리한 행동을 멈추고 자아를 관조하며 힘을 축적하십시오." },
        { name: "산화비 (山火賁)", hanja: "山火賁", symbol: "001101", desc: "산 아래 노을이 져서 산맥이 아름답게 채색되는 모양입니다. 외적인 화려함보다 내면의 진실한 수양이 돋보여야 합니다." },
        { name: "산풍고 (山風蠱)", hanja: "山風蠱", symbol: "001110", desc: "그릇 속에 벌레가 생겨 썩어 들어가는 정체의 괘입니다. 묵은 습관과 개혁할 부분을 단호하게 수술해야 일어섭니다." },
        { name: "산천대축 (山天大畜)", hanja: "山天大畜", symbol: "001111", desc: "거대한 산속에 하늘을 가두어 품어두는 상입니다. 원대한 포부를 지니고 재능과 덕망을 부단히 비축할 때입니다." },
        { name: "수지비 (水지비)", hanja: "水地比", symbol: "010000", desc: "땅 위에 물이 흘러 스며들듯 완벽히 조화로운 상태입니다. 협력자를 얻고 신뢰를 다져 큰 화합을 도모하십시오." },
        { name: "수뢰준 (水雷屯)", hanja: "水雷屯", symbol: "010001", desc: "단단한 겨울 흙을 뚫고 새싹이 돋아나려는 험난한 시작입니다. 초기의 고통을 의지로 버텨내면 장성할 것입니다." },
        { name: "중수감 (重水坎)", hanja: "坎爲水", symbol: "010010", desc: "험난한 물구덩이가 거듭 가로막고 있는 고난의 시기입니다. 굳건한 신념과 정직함을 잃지 않으면 마침내 극복합니다." },
        { name: "수택절 (水澤節)", hanja: "수택절", symbol: "010011", desc: "마디가 튼튼한 대나무처럼 한계와 규율을 정하고 절제해야 합니다. 과도한 욕심은 붕괴를 초래할 뿐입니다." },
        { name: "수산건 (水山蹇)", hanja: "水山蹇", symbol: "010100", desc: "눈길 위에 얼어붙은 산을 만난 형상으로 전진하기 어렵습니다. 한 발 물러서서 우회하거나 조력자를 찾으십시오." },
        { name: "수화기제 (水火旣濟)", hanja: "水火旣濟", symbol: "010101", desc: "물과 불이 가장 이상적인 균형을 이루어 모든 목표를 달성한 완성의 상입니다. 단, 쇠락에 미리 대비해야 합니다." },
        { name: "수풍정 (水風井)", hanja: "水風井", symbol: "010110", desc: "마르지 않는 깊고 맑은 우물처럼 끊임없이 사람들에게 지혜를 공급하고 덕을 베풀 때 만인의 지지를 얻습니다." },
        { name: "수천수 (水天需)", hanja: "水天需", symbol: "010111", desc: "비구름이 하늘 가득하나 아직 비는 내리지 않는 상입니다. 조급한 행동을 삼가고 느긋하게 실력을 기르며 기다리세요." },
        { name: "풍지관 (風地觀)", hanja: "風地觀", symbol: "011000", desc: "바람이 대지 위를 자유롭게 쓸고 가며 두루 관찰하는 형상입니다. 내면을 성찰하고 상황을 조용히 지켜봐야 합니다." },
        { name: "풍뢰익 (風雷益)", hanja: "風雷益", symbol: "011001", desc: "바람이 불고 천둥이 쳐서 농작물을 성숙하게 만드는 유익한 괘입니다. 적극적으로 사업을 추진하고 도움을 요청하세요." },
        { name: "풍수환 (풍수환)", hanja: "風水渙", symbol: "011010", desc: "따뜻한 봄바람이 불어 얼어붙은 강물을 녹여 흩어버리는 형국입니다. 묵은 오해와 장애가 흩어지고 활로가 열립니다." },
        { name: "풍택중부 (風澤中부)", hanja: "風澤中孚", symbol: "011011", desc: "연못 위에 바람이 불며 마음속 깊은 진정성과 신의를 전파하는 괘입니다. 지극한 정성으로 사람을 대하면 크게 통합니다." },
        { name: "풍산점 (風산점)", hanja: "風산점", symbol: "011100", desc: "기러기가 줄을 맞추어 산 위로 서서히 올라가는 점진적 발전의 형상입니다. 서두르지 않는 절차가 대성을 이끕니다." },
        { name: "풍화가인 (風화가인)", hanja: "風火家人", symbol: "011101", desc: "바람이 불 앞에서 조화를 이루어 집안을 따스하게 지킵니다. 가정을 우선 돌보고 내부 단속에 힘쓰는 것이 현명합니다." },
        { name: "중풍손 (重風巽)", hanja: "巽爲風", symbol: "011110", desc: "부드러운 바람이 거듭 불어와 만물에 스며드는 유화적 침투의 괘입니다. 억지 부리지 말고 부드러움으로 설득하십시오." },
        { name: "풍천소축 (風天小畜)", hanja: "風天小畜", symbol: "011111", desc: "세찬 바람이 불어 구름이 가득하나 아직 비는 오지 않습니다. 소소한 내실을 다지며 작은 축적에 만족할 때입니다." },
        { name: "뇌지예 (뇌지예)", hanja: "雷地豫", symbol: "100000", desc: "땅을 뚫고 우렁찬 천둥소리가 울려 퍼지며 겨울잠을 깨우는 즐거운 시기입니다. 만반의 준비를 마치고 비상하십시오." },
        { name: "택뢰수 (택뢰수)", hanja: "澤雷隨", symbol: "100001", desc: "우레가 연못 아래로 들어가 쉬는 상으로 자연의 순리에 순응하는 상태입니다. 타협적 태도와 원만한 수용이 길합니다." },
        { name: "뇌수해 (雷水解)", hanja: "雷水解", symbol: "100010", desc: "봄비와 함께 천둥이 치며 겨우내 꽁꽁 얼어붙었던 만물을 일시에 풀어헤치는 쾌괘입니다. 모든 막힘이 시원히 해소됩니다." },
        { name: "뇌택귀매 (雷澤歸妹)", hanja: "雷澤歸妹", symbol: "100011", desc: "어린 소녀가 도리와 순서를 어기고 먼저 시집을 가려다 화를 입는 형국입니다. 편법을 삼가고 정당한 절차를 밟으세요." },
        { name: "중뢰진 (重雷震)", hanja: "震爲雷", symbol: "100100", desc: "우렁찬 천둥소리가 세상을 진동시켜 사람들을 놀라게 하는 상입니다. 공포에 질리지 않고 평정을 지키면 도리어 대복이 옵니다." },
        { name: "뇌화풍 (雷화풍)", hanja: "雷火豊", symbol: "100101", desc: "천둥이 치고 번개가 허공을 대낮처럼 찬란하게 밝히는 풍요와 번성의 극치입니다. 교만을 자제하고 그늘을 예방하십시오." },
        { name: "뇌산소과 (雷山小過)", hanja: "雷山小過", symbol: "100110", desc: "새가 둥지를 낮추어 낮게 비행하는 지혜가 필요한 시기입니다. 큰 모험은 불길하며, 지극히 성실하고 소박해야 안전합니다." },
        { name: "뇌천대장 (雷天대장)", hanja: "雷天大壯", symbol: "100111", desc: "하늘 높이 천둥이 치니 기세등등하고 용맹한 형상입니다. 힘이 너무 강하여 부러질 수 있으니 예의와 내실을 챙겨야 합니다." },
        { name: "화지진 (화지진)", hanja: "火地晉", symbol: "101000", desc: "대지 위로 붉은 해가 찬란히 솟구쳐 오르는 비상의 괘입니다. 지위가 상승하고 재능을 만천하에 떨치게 될 상승기입니다." },
        { name: "화뢰서합 (火뢰서합)", hanja: "火雷噬嗑", symbol: "101001", desc: "방해하는 뼈를 이빨로 강하게 깨물어 부수는 정의의 괘입니다. 장애물을 엄격하고 공정하게 처리해야 전진합니다." },
        { name: "화수미제 (화수미제)", hanja: "火수미제", symbol: "101010", desc: "불은 위에 있고 물은 아래에 머물러 아직 화합하지 못한 미완성입니다. 그러나 장차 무한히 시작될 새 희망을 품고 있습니다." },
        { name: "화택규 (화택규)", hanja: "火澤睽", symbol: "101011", desc: "불은 올라가고 연못 물은 내려가서 서로 등돌린 형상입니다. 반목을 버리고 타인과 나와의 다름을 조화롭게 녹여내십시오." },
        { name: "화산려 (火山旅)", hanja: "火山旅", symbol: "101100", desc: "외로운 나그네가 횃불을 들고 쓸쓸히 산길을 걸어가는 여정입니다. 타지나 객지에서 신중하고 겸손해야 화를 피합니다." },
        { name: "중화리 (重火離)", hanja: "離爲火", symbol: "101101", desc: "타오르는 횃불 두 개가 겹쳐 세상을 대낮처럼 밝히는 찬란한 학문과 예술의 괘입니다. 명예를 얻고 두각을 나타냅니다." },
        { name: "화풍정 (화풍정)", hanja: "火風鼎", symbol: "101110", desc: "세 발 달린 가마솥에 신비로운 영약을 끓이는 지배의 괘입니다. 세 기운이 조율되어 귀중한 결실과 지위를 공고히 합니다." },
        { name: "화천대유 (화천대유)", hanja: "火天大有", symbol: "101111", desc: "하늘 위에 활활 타오르는 태양이 떠 있으니 세상의 모든 보물을 밝히고 소유하게 될 가장 원대한 평생 대길괘입니다." },
        { name: "택지췌 (택지췌)", hanja: "澤地萃", symbol: "110000", desc: "맑은 물이 땅으로 흘러들어 거대한 오아시스를 만드는 풍요로운 모임입니다. 인재와 돈이 몰려오니 덕으로 다스리십시오." },
        { name: "택풍대과 (택풍대과)", hanja: "澤風大過", symbol: "110001", desc: "연못 밑에 굳건한 버팀목이 휘청거릴 정도로 과중한 책임감과 부담이 서린 상입니다. 짐을 덜어내고 뚝심 있게 돌파해야 합니다." },
        { name: "택수곤 (택수곤)", hanja: "澤수곤", symbol: "110010", desc: "연못 밑바닥에 물이 완전히 말라붙어 물고기들이 말라 죽어가는 곤궁입니다. 사려 깊게 자중하며 내적 덕성을 기르세요." },
        { name: "택화혁 (택화혁)", hanja: "澤火革", symbol: "110011", desc: "용광로 속에서 금속을 녹여 완전히 새로운 명검을 주조하는 혁신입니다. 낡은 방식을 완전히 버려야 대운이 열립니다." },
        { name: "중택태 (重澤兌)", hanja: "兌爲澤", symbol: "110100", desc: "맑은 호수 두 개가 나란히 맞닿아 일렁이며 사람들을 즐겁게 만드는 기쁨의 괘입니다. 탁월한 화술과 기쁨으로 길합니다." },
        { name: "택산함 (택산함)", hanja: "澤山咸", symbol: "110101", desc: "산봉우리 위에 고요한 호수가 놓여 서로 말없이 정서적 감동과 애정을 주고받는 상입니다. 진솔한 마음이 서로 통합니다." },
        { name: "택뢰수 (택뢰수)", hanja: "澤雷隨", symbol: "110110", desc: "우레의 소리에 맞춰 연못 물결이 자연스레 따르는 상입니다. 고집을 내려놓고 대세와 순리에 따르면 행운이 따릅니다." },
        { name: "천택리 (천택리)", hanja: "天澤履", symbol: "110111", desc: "하늘 아래 연못이 있으니 서열이 뚜렷하고 예의가 충만한 괘입니다. 호랑이 꼬리를 밟아도 바른 도리를 지키면 무사합니다." },
        { name: "천지비 (천지비)", hanja: "天地否", symbol: "111000", desc: "하늘 기운은 저 높이 올라가고 땅 기운은 꺼져 내려 소통이 절망적으로 막힌 형세입니다. 욕망을 버리고 기도하며 참으십시오." },
        { name: "천풍구 (천풍구)", hanja: "天風姤", symbol: "111001", desc: "넓고 드넓은 하늘 아래 한 줄기 돌풍이 불어와 낯선 인연과 뜻밖의 충격을 만나는 괘입니다. 경솔한 계약과 유혹을 경계하십시오." },
        { name: "천수송 (천수송)", hanja: "天水訟", symbol: "111010", desc: "하늘과 물이 다른 궤도로 움직여 격렬한 법적 다툼이나 분쟁이 우려되는 운입니다. 먼저 한 보 양보하는 것이 상책입니다." },
        { name: "천화동인 (천화동인)", hanja: "天화동인", symbol: "111100", desc: "드넓은 벌판 위에 모닥불을 피우고 뜻이 같은 동지들과 원대한 대업을 결의하는 상입니다. 동업이나 협력이 대성합니다." },
        { name: "천산둔 (천산둔)", hanja: "天山遯", symbol: "111101", desc: "하늘 높이 산이 솟아도 하늘에 닿지 못해 결국 물러나는 상입니다. 소인배를 피해 한 걸음 물러나 숨는 것이 현명합니다." },
        { name: "천뢰무망 (천뢰무망)", hanja: "天雷無妄", symbol: "111110", desc: "하늘 위에서 천둥이 치나 욕심 없이 맑은 마음에 천벌이 비껴가는 형상입니다. 정직하고 순수하게 행하면 큰 경사입니다." },
        { name: "택천쾌 (택천쾌)", hanja: "澤天夬", symbol: "111111", desc: "제방에 차오른 물이 일시에 터져 장애물을 쓸어버리는 강력한 결단의 괘입니다. 사적인 감정을 배제하고 대의로써 결행하세요." },
        { name: "중천건 (重天乾)", hanja: "乾爲天", symbol: "111111", desc: "하늘 위에 또 하늘이 펼쳐지니 용이 구름을 타고 비상하듯 스스로를 강건하게 채우며 나아갈 평생의 극강 창조운입니다." }
    ];

    // Four Books (사서 - 대학/논어/맹자/중용) Classic Quotes Dataset
    const classicQuotes = [
        {
            hanja: "禮之用 和爲貴 (예지용 화위귀)",
            hangul: "예의 쓰임에는 조화로움이 가장 귀하다. 타인과의 결속에서 고집보다 진정한 화합을 도모하십시오. - 《논어(論語)》"
        },
        {
            hanja: "見利思義 (견리사의)",
            hangul: "이로운 재화나 눈앞의 이득을 보거든 그것이 의로운가를 먼저 생각하여 경영해야 흔들리지 않습니다. - 《논어(論語)》"
        },
        {
            hanja: "家和萬事成 (가화만사성)",
            hangul: "집안이 화목하면 모든 일이 순리대로 이루어진다. 가장 가까운 가족의 신뢰가 일상 번영의 뿌리입니다. - 《대학(大學)》 사상"
        },
        {
            hanja: "富與貴 是人之所欲 不以其道 得之 不處 (부여귀 시인지소욕 불이기도 득지 불처)",
            hangul: "부와 귀는 누구나 바라지만, 올바른 도리로써 얻지 않았다면 결코 누리지 않고 버려야 번창합니다. - 《논어(論語)》"
        },
        {
            hanja: "天將降大任 必先苦其心志 (천장강대임 필선고기심지)",
            hangul: "하늘이 장차 그 사람에게 큰 임무를 내리려 하실 때는 반드시 먼저 그 심지를 괴롭게 하십니다. - 《맹자(孟子)》"
        },
        {
            hanja: "君子之道 造端乎夫婦 (군자지도 조단호부부)",
            hangul: "군자의 위대한 도는 부부 관계(가장 순수한 남녀의 결속)의 신뢰와 화합에서 출발하여 세상에 퍼집니다. - 《중용(中庸)》"
        },
        {
            hanja: "萬物竝育而不相害 道竝행而不相悖 (만물병육이불상해 도병행이불상패)",
            hangul: "만물은 함께 자라면서도 서로를 해치지 않으며, 진리는 서로 어긋나지 않고 병행합니다. 조화를 도모하세요. - 《중용(中庸)》"
        }
    ];

    // Characteristics Korean Descriptions mappings
    const mbtiDescriptions = {
        'ISTJ': '신뢰할 수 있고 전통을 중시하는 현실주의자',
        'ISFJ': '차분하고 헌신적인 따뜻한 수호자',
        'INFJ': '통찰력 있고 이상적인 내면 지향적 옹호자',
        'INTJ': '전략적이고 이성적인 자아 통제형 분석가',
        'ISTP': '만능 재주꾼이자 뛰어난 현실 관찰자',
        'ISFP': '예술가적 기질을 가진 유연하고 따뜻한 온정가',
        'INFP': '풍부한 감수성과 신념을 지닌 중재자',
        'INTP': '비판적이고 창의적인 원리 지향적 사색가',
        'ESTP': '현실적이고 모험을 적극적으로 즐기는 사업가',
        'ESFP': '사교적이고 풍부한 유쾌함을 지닌 연예인',
        'ENFP': '열정적이고 상상력이 풍부한 활동가',
        'ENTP': '도전과 유쾌한 논쟁을 즐기는 다재다능한 변론가',
        'ESTJ': '조직적이고 실천을 최우선으로 하는 관리자',
        'ESFJ': '친절하고 사교적인 사려 깊은 외교관',
        'ENFJ': '카리스마 있고 사람을 끄는 헌신적인 인도자',
        'ENTJ': '결단력 있고 통솔력 있는 원대한 기상의 지도자'
    };

    const bloodDescriptions = {
        'A': 'A형 특유의 신중하고 타인을 섬세하게 배려하는 기질',
        'B': 'B형 특유의 자유분방하고 창의적인 주관을 뚜렷이 관철하는 기질',
        'O': 'O형 특유의 활동적이고 사교적이며 강한 생활력을 지닌 기질',
        'AB': 'AB형 특유의 이성적이고 예술적인 날카로운 직관을 발휘하는 기질'
    };

    const handDescriptions = {
        '원형': '감수성이 매우 풍부하고 대인관계를 원만하고 부드럽게 감싸안는 원형(圓形) 손금의 복록',
        '방형': '규칙성과 실천력이 매우 뛰어나며 성실하게 삶을 설계하는 방형(方形) 수형의 기운',
        '첨형': '상상력이 깊고 미적 영감과 예술적 육감이 풍부하게 솟아나는 첨형(尖形) 손금의 복록',
        '사선형': '현실 개척의 모험심이 강하고 활발한 신체적 실행력을 부단히 발휘하는 사선형(斜線形) 수형의 기운'
    };

    const faceDescriptions = {
        '이마': '이마(초년운/명예) 부위의 맑고 당당한 빛을 통해 학업적 두각과 초기 인생 명예를 견인하는 관상학적 성품',
        '눈': '눈(정신/눈빛) 부위의 영롱하고 예리한 응시를 통해 세상의 이치를 꿰뚫고 올바르게 헤쳐나가는 관상학적 총명함',
        '코': '코(재물/자존심) 부위의 웅장하고 중심이 굳건한 형상을 통해 부를 정당하게 끌어당기는 관상학적 풍요성',
        '입': '입(말년운/애정) 부위의 두터우며 끝이 온화하게 올라가 주변의 덕과 사랑을 말년까지 유도하는 관상학적 신뢰성',
        '턱': '턱(의지/대인관계) 부위의 굳건하고 안정된 골격을 통해 대중을 든든하게 수용하고 결실을 맺는 관상학적 끈기'
    };

    // RESTURED 50:50 East-West balanced interpretation generator
    function generateFusionInterpretation(pillarId, cardObj, isUpright, strongestName, weakestName, mbti, blood, hand, face) {
        const meaningText = isUpright ? cardObj.meaningUpright : cardObj.meaningReversed;
        const directionText = isUpright ? '정방향' : '역방향';
        
        const strongEl = strongestName.split('(')[0].trim();
        const weakEl = weakestName.split('(')[0].trim();
        
        const mbtiDetail = mbtiDescriptions[mbti] || mbti;
        const bloodDetail = bloodDescriptions[blood] || `${blood}형`;
        const handDetail = handDescriptions[hand] || `${hand} 손금`;
        const faceDetail = faceDescriptions[face] || `${face} 관상`;

        let easternInterpretation = "";
        let westernInterpretation = "";
        
        switch(pillarId) {
            case 'love':
                easternInterpretation = `동양 철학의 관점에서, 당신의 사주 내 가장 강력한 <strong>${strongEl}</strong>의 성질이 원만한 대인 교류를 견인하며 부족한 <strong>${weakEl}</strong>의 자리를 수련하게 만듭니다. 예와 조화를 중시하는 동양 사상의 가르침처럼, 음과 양이 서로 어긋나지 않고 상대를 존중하고 한 보 뒤로 물러나 귀를 기울일 때 진정한 인연의 덕이 안정적으로 바로 서게 됩니다.`;
                westernInterpretation = `여기에 서양 타로의 ${cardObj.title} (${directionText}) 에너지가 결합하여 [${meaningText}] 성향을 극대화합니다. 현대적인 ${mbti} (${mbtiDetail})의 풍부한 소통 태도와 ${bloodDetail}, 물리적 수형인 ${handDetail} 및 ${faceDetail}의 매력적인 기운이 융합되어 당신만이 지닌 특별한 애정적 끌림과 친밀성을 활기차게 꽃피우게 될 것입니다.`;
                break;
                
            case 'economy':
                easternInterpretation = `동양적 사주 경영론에 따르면, 강성한 <strong>${strongEl}</strong>의 현실 개척 기운을 활용하여 부를 창출해 내지만, 쇠약한 <strong>${weakEl}</strong>의 기운으로 인해 자칫 세는 구멍을 막아야 할 필요가 있습니다. '견리사의(見利思義)'의 동양 고전 경구처럼 눈앞의 가벼운 탐욕보다 공적인 신뢰와 의로움을 굳건하게 관철할 때 거대한 재정적 방어가 성립됩니다.`;
                westernInterpretation = `이와 연동하여 서양 타로 ${cardObj.title} (${directionText}) 카드는 재정적 의사결정에 있어 [${meaningText}] 방향의 영적 통찰을 제공합니다. ${mbti}의 전략적인 합리성 및 ${bloodDetail}의 조심성, 그리고 실천을 이끄는 ${handDetail}의 추진력과 ${faceDetail}이 조화를 이루어 위기를 회피하고 탄탄하고 안정적인 자산 운용을 실현하도록 인도합니다.`;
                break;
                
            case 'family':
                easternInterpretation = `전통 가문 조화론에 따르면, 가족 관계의 뼈대는 당신 사주의 중심 기운인 <strong>${strongEl}</strong>의 포용력을 바탕으로 구축되며, 가화만사성(家和萬事成)의 유교적 도덕 사상이 그 기둥을 이룹니다. 음양오행의 균형이 무너지지 않도록 서로 다른 에너지를 이해하고 순리에 맞게 조율하는 것이 동양적 효와 가족적 유대의 핵심입니다.`;
                westernInterpretation = `여기에 서양 타로 ${cardObj.title} (${directionText})의 해석이 겹치며 가족관계 소통에서 [${meaningText}] 에너지를 방출합니다. 당신이 지닌 ${mbti}의 섬세한 이해심과 ${bloodDetail}의 부드러움, 그리고 가정의 편안함을 상징하는 ${handDetail} 및 ${faceDetail}의 따스한 신체 기질이 함께 작용하여 가정에 깊은 평화와 평생의 안식처를 선사할 것입니다.`;
                break;
                
            case 'wealth':
                easternInterpretation = `동양적 재물축적론(財物蓄積論) 상, 평생에 거친 부의 보존은 강성한 <strong>${strongEl}</strong> 오행의 수호 에너지에 기반하되, 취약한 <strong>${weakEl}</strong>을 보충해 주는 주변 조력자들의 조언을 경청할 때 성립됩니다. 정당한 방식을 통하지 않은 번영은 일시적인 신기루에 불과하다는 맹자의 경구가 재물 그릇을 온전히 지탱해 줍니다.`;
                westernInterpretation = `물리적 성향 면에서는 타로 ${cardObj.title} (${directionText})의 [${meaningText}] 카드가 금전의 창구를 확장시킵니다. 당신의 기질을 나타내는 ${mbti} 유형 특유의 통찰과 실행, ${bloodDetail}의 강인함, 그리고 부를 단단히 쥐는 형상의 ${handDetail} 및 재물 복을 담은 ${faceDetail}이 톱니바퀴처럼 맞물려 상호 시너지를 내며 큰 성취를 이룩합니다.`;
                break;
                
            case 'effort':
                easternInterpretation = `동양의 수양론에 따르면, 당신의 노력과 끈기는 부족한 <strong>${weakEl}</strong>을 메우기 위해 끊임없이 자신을 극복하려는 독공(篤工)의 의지와 사주의 주된 성분인 <strong>${strongEl}</strong>의 야망을 원동력 삼아 뿜어져 나옵니다. 큰 그릇을 만들기 위해 뼈와 마음을 먼저 단련시킨다는 고전적 극기(克己) 사상이 평생의 인내를 이끌어 줍니다.`;
                westernInterpretation = `이와 동시에 서양 오라클 타로인 ${cardObj.title} (${directionText})는 전진의 고비마다 [${meaningText}]의 지침을 불어넣습니다. 당신 고유의 ${mbti} 유형다운 뜨거운 열망과 성실성, 그리고 성실한 전진을 증명하는 ${handDetail}과 눈부신 의지력을 내비치는 ${faceDetail}의 지표가 만나 어떠한 난관 앞에서도 굴하지 않고 웅장한 승리를 견인할 것입니다.`;
                break;
                
            case 'marriage':
                easternInterpretation = `인륜지대사인 혼인에 있어서는 사주의 <strong>${strongEl}</strong> 오행이 가지는 강렬한 결속 기운과 배우자 자리를 나타내는 <strong>${weakEl}</strong>의 평화로운 수렴 상태가 평생 파트너십의 양상을 규정합니다. '부부의 신뢰에서 인간의 진정한 도가 시작된다'는 중용의 예법처럼 신독(愼獨)의 깊은 정절과 신뢰가 안정적인 백년해로의 도리를 세웁니다.`;
                westernInterpretation = `여기에 영적인 타로 카드인 ${cardObj.title} (${directionText})가 가지는 [${meaningText}] 정서적 파동이 융합됩니다. 평생의 교류를 담당할 ${mbti} 성향의 헌신성과 ${bloodDetail}의 신뢰감, 그리고 결혼선이 선명히 담긴 ${handDetail}과 부부간의 도리를 대변하는 ${faceDetail}이 결합하여 인생의 여정을 아름다운 눈빛으로 완벽히 동행하도록 이끌어 줍니다.`;
                break;
                
            case 'relation':
                easternInterpretation = `당신의 우주적 사주 흐름은 오행 중 가장 강력한 <strong>${strongEl}</strong>의 극적인 활성과 취약한 <strong>${weakEl}</strong>의 평생적인 기운 융합을 거치며 자연의 거대한 순리 아래 부단히 자아를 진화시켜 갑니다. 만물이 서로 충돌하지 않고 화합하며 도를 넓혀가는 우주의 거대한 음양 순환 이치가 당신의 사회적 관계를 온화하게 보호합니다.`;
                westernInterpretation = `이에 서양 신비주의의 ${cardObj.title} (${directionText}) 카드가 조언하는 [${meaningText}]의 영적 메시지가 든든한 등불이 되어줍니다. 성향적인 ${mbti}의 조화로운 태도와 ${bloodDetail}의 직관력, 그리고 인간관계의 지형도를 그려내는 ${handDetail} 및 ${faceDetail}의 지혜로운 형상이 모두 결합하여 마침내 당신만의 완전하고 풍요로운 운명을 도출할 것입니다.`;
                break;
                
            default:
                easternInterpretation = `사주와 오행의 자연스러운 기운이 순환하며 삶의 균형을 찾아가도록 인도합니다.`;
                westernInterpretation = `타로 카드 ${cardObj.title}의 신비로운 서양적 조언이 당신의 발걸음을 아름답게 축복합니다.`;
        }
        
        // Return exactly 50% Eastern + 50% Western text representation
        return `${easternInterpretation}<br><br>${westernInterpretation}`;
    }

    // Saju DOM Selectors
    const sajuGender = document.getElementById('saju-gender');
    const sajuCalendar = document.getElementById('saju-calendar');
    const sajuYear = document.getElementById('saju-year');
    const sajuMonth = document.getElementById('saju-month');
    const sajuDay = document.getElementById('saju-day');
    const sajuTime = document.getElementById('saju-time');
    const sajuMbti = document.getElementById('saju-mbti');
    const sajuBlood = document.getElementById('saju-blood');
    const sajuHand = document.getElementById('saju-hand');
    const sajuFace = document.getElementById('saju-face');
    const sajuSubmitBtn = document.getElementById('saju-submit-btn');
    const sajuResultsContainer = document.getElementById('saju-results-container');
    const sajuEmptyContainer = document.getElementById('saju-empty-container');
    const sajuUserSummary = document.getElementById('saju-user-summary');
    const sajuElementInterpretation = document.getElementById('saju-element-interpretation');
    const sajuSynthesisReport = document.getElementById('saju-synthesis-report');
    const sajuIchingHexagram = document.getElementById('saju-iching-hexagram');
    const sajuIchingTitle = document.getElementById('saju-iching-title');
    const sajuIchingDesc = document.getElementById('saju-iching-desc');

    // Five Element Graph Selectors
    const barWood = document.querySelector('.bar-wood');
    const barFire = document.querySelector('.bar-fire');
    const barEarth = document.querySelector('.bar-earth');
    const barMetal = document.querySelector('.bar-metal');
    const barWater = document.querySelector('.bar-water');

    sajuSubmitBtn.addEventListener('click', () => {
        // Init Audio Context on user gesture
        initAudio();
        
        playSound('shuffle');
        setTimeout(() => {
            playSound('bell');
        }, 500);

        // Inputs
        const gender = sajuGender.value;
        const calendar = sajuCalendar.value;
        const year = parseInt(sajuYear.value);
        const month = parseInt(sajuMonth.value);
        const day = parseInt(sajuDay.value);
        const timeStr = sajuTime.value;
        const mbti = sajuMbti.value;
        const blood = sajuBlood.value;
        const hand = sajuHand.value;
        const face = sajuFace.value;

        // Generate seed string from inputs for 100% deterministic results
        const seedStr = `${gender}-${calendar}-${year}-${month}-${day}-${timeStr}-${mbti}-${blood}-${hand}-${face}`;
        const seedParts = cyrb128(seedStr);
        const prng = mulberry32(seedParts[0]);

        // Year Pillar (Handling Pre-1984 negative years perfectly)
        let yStem = (year - 1984) % 10;
        if (yStem < 0) yStem += 10;
        let yBranch = (year - 1984) % 12;
        if (yBranch < 0) yBranch += 12;

        // Month Pillar
        let startMonthStem = (yStem % 5) * 2 + 2;
        let mStem = ((startMonthStem + (month - 2)) % 10 + 10) % 10;
        let mBranch = month % 12;

        // Day Pillar
        const refDate = new Date(1900, 0, 31);
        const targetDate = new Date(year, month - 1, day);
        const diffTime = targetDate.getTime() - refDate.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        
        let dStem = diffDays % 10;
        if (dStem < 0) dStem += 10;
        let dBranch = (4 + diffDays) % 12;
        if (dBranch < 0) dBranch += 12;

        // Hour Pillar
        let hStem = 0;
        let hBranch = 0;
        let hasHour = false;
        
        if (timeStr !== '모름') {
            hasHour = true;
            const timeMap = {
                '자시': 0, '축시': 1, '인시': 2, '묘시': 3, '진시': 4, '사시': 5,
                '오시': 6, '미시': 7, '신시': 8, '유시': 9, '술시': 10, '해시': 11
            };
            hBranch = timeMap[timeStr] !== undefined ? timeMap[timeStr] : 6;
            
            const startHourStem = (dStem % 5) * 2;
            hStem = (startHourStem + hBranch) % 10;
        }

        // Count elements
        const elementsCount = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
        let totalPoints = 0;

        function addElement(type) {
            if (elementsCount.hasOwnProperty(type)) {
                elementsCount[type]++;
            }
        }

        addElement(stemElements[yStem]);
        addElement(branchElements[yBranch]);
        totalPoints += 2;

        addElement(stemElements[mStem]);
        addElement(branchElements[mBranch]);
        totalPoints += 2;

        addElement(stemElements[dStem]);
        addElement(branchElements[dBranch]);
        totalPoints += 2;

        if (hasHour) {
            addElement(stemElements[hStem]);
            addElement(branchElements[hBranch]);
            totalPoints += 2;
        }

        const woodPct = Math.round((elementsCount.wood / totalPoints) * 100);
        const firePct = Math.round((elementsCount.fire / totalPoints) * 100);
        const earthPct = Math.round((elementsCount.earth / totalPoints) * 100);
        const metalPct = Math.round((elementsCount.metal / totalPoints) * 100);
        const waterPct = Math.round((elementsCount.water / totalPoints) * 100);

        // Update css custom variables and labels for graph
        barWood.style.setProperty('--val', `${woodPct}%`);
        barWood.querySelector('.element-label').textContent = `목 ${woodPct}%`;

        barFire.style.setProperty('--val', `${firePct}%`);
        barFire.querySelector('.element-label').textContent = `화 ${firePct}%`;

        barEarth.style.setProperty('--val', `${earthPct}%`);
        barEarth.querySelector('.element-label').textContent = `토 ${earthPct}%`;

        barMetal.style.setProperty('--val', `${metalPct}%`);
        barMetal.querySelector('.element-label').textContent = `금 ${metalPct}%`;

        barWater.style.setProperty('--val', `${waterPct}%`);
        barWater.querySelector('.element-label').textContent = `수 ${waterPct}%`;

        // Element analysis text
        const pctArr = [
            { name: '목(木)', val: woodPct, desc: '목(木 - 나무)의 기운이 가장 강합니다. 당신은 시작하는 에너지가 대단하며 창의적이고 적극적인 추진력을 지니고 있습니다. 새로운 분야에 도전하는 것을 두려워하지 않으나, 끈기와 마무리를 보완하는 노력이 필요할 수 있습니다.' },
            { name: '화(火)', val: firePct, desc: '화(火 - 불)의 기운이 가장 강합니다. 당신은 뜨거운 열정과 뛰어난 자기 표현력을 지니고 있어 주위 사람들을 이끄는 리더십이 돋보입니다. 매사에 적극적이지만 감정이 앞설 수 있으니 가끔은 멈추어 냉철함을 되찾는 것이 이롭습니다.' },
            { name: '토(土)', val: earthPct, desc: '토(土 - 흙)의 기운이 가장 강합니다. 당신은 신용과 신뢰를 중요시하며, 포용력이 넓고 묵묵히 자리를 지키는 안정감을 줍니다. 중재 능력이 뛰어나지만 다소 고집이 세지거나 급격한 변화를 싫어할 수 있으니 유연성을 기르는 것이 도움이 됩니다.' },
            { name: '금(金)', val: metalPct, desc: '금(金 - 쇠)의 기운이 가장 강합니다. 당신은 결단력하고 의지력을 지녔으며, 시비를 가리는 판단력이 확실하고 정의롭습니다. 맺고 끊음이 정확해 공평무사하지만 타인에게 다소 냉정해 보일 수 있으니 자비로운 마음을 품어보세요.' },
            { name: '수(水)', val: waterPct, desc: '수(水 - 물)의 기운이 가장 강합니다. 당신은 지혜가 깊고 침착하며, 흐르는 물처럼 환경에 맞추어 유연하게 대처하는 능력이 우수합니다. 생각이 깊어지면 망설임이 길어질 수 있고, 속마음을 쉽게 드러내지 않아 오해를 살 수 있으니 적극적인 표현을 잊지 마세요.' }
        ];
        pctArr.sort((a, b) => b.val - a.val);
        const strongest = pctArr[0];

        const minPctArr = [
            { name: '목(木)', val: woodPct, desc: '목(木)의 기운이 부족하여 시작과 도전의 추진력이 부족할 수 있습니다. 적극적인 실천력을 기르고 초록빛 자연을 자주 접하면 좋습니다.' },
            { name: '화(火)', val: firePct, desc: '화(火)의 기운이 부족하여 열정과 사교성이 약해 보일 수 있습니다. 따뜻한 성품을 유지하고 야외 활동을 활발히 늘리는 것이 이롭습니다.' },
            { name: '토(土)', val: earthPct, desc: '토(土)의 기운이 부족하여 다소 변덕스럽거나 안정감이 부족할 수 있습니다. 끈기를 지니고 실생활의 규칙성과 신용을 지키기 위해 노력하는 자세가 필요합니다.' },
            { name: '금(金)', val: metalPct, desc: '금(金)의 기운이 부족하여 결단력이 흔들리고 마무리가 약할 수 있습니다. 끊고 맺는 의사결정을 명확히 하고 강인한 정신력을 가다듬으세요.' },
            { name: '수(水)', val: waterPct, desc: '수(水)의 기운이 부족하여 유연한 융통성이나 지혜로운 경청 능력이 부족하기 쉽습니다. 상대방의 의견을 잘 수렴하고 명상을 통하여 마음을 차분히 가라앉히는 시간을 가져보세요.' }
        ];
        minPctArr.sort((a, b) => a.val - b.val);
        const weakest = minPctArr[0];

        sajuElementInterpretation.innerHTML = `<strong>오행의 흐름 분석:</strong> ${strongest.desc}<br><br><strong>보완해야 할 조언:</strong> ${weakest.desc}`;

        // Summary Text
        const pillarText = `년주: ${stemChars[yStem]}${branchChars[yBranch]}(${stemHangul[yStem]}${branchHangul[yBranch]}) · 월주: ${stemChars[mStem]}${branchChars[mBranch]}(${stemHangul[mStem]}${branchHangul[mBranch]}) · 일주: ${stemChars[dStem]}${branchChars[dBranch]}(${stemHangul[dStem]}${branchHangul[dBranch]}) ${hasHour ? `· 시주: ${stemChars[hStem]}${branchChars[hBranch]}(${stemHangul[hStem]}${branchHangul[hBranch]})` : '· 시주: 미상'}`;
        sajuUserSummary.innerHTML = `${year}년 ${month}월 ${day}일 ${hasHour ? `${timeStr} 태생` : '태생'} ${gender}의 사주운명<br><span style="font-size: 0.85rem; color: var(--color-gold-light); font-weight: 500;">${pillarText}</span>`;

        // Calculate and Render I-Ching Hexagram
        const hexagramIndex = Math.floor(prng() * 64);
        const hexagram = ichingHexagrams[hexagramIndex];
        
        sajuIchingTitle.textContent = `${hexagram.name} (${hexagram.hanja})`;
        sajuIchingDesc.textContent = hexagram.desc;

        // Render hexagram bars (bottom-up: index 0 to 5 of the symbol character string)
        sajuIchingHexagram.innerHTML = '';
        for (let i = 0; i < 6; i++) {
            const lineVal = hexagram.symbol.charAt(i); // '0' is yin, '1' is yang
            const bar = document.createElement('div');
            bar.className = `iching-bar ${lineVal === '1' ? 'yang' : 'yin'}`;
            sajuIchingHexagram.appendChild(bar);
        }

        // Deck Setup
        loadSavedCards();
        const combinedDeck = [...myCards];
        const existingTitles = new Set(combinedDeck.map(c => c.title));
        fallbackCards.forEach(c => {
            if (!existingTitles.has(c.title)) {
                combinedDeck.push(c);
            }
        });

        // Fisher-Yates Shuffle with deterministic seed
        for (let i = combinedDeck.length - 1; i > 0; i--) {
            const j = Math.floor(prng() * (i + 1));
            [combinedDeck[i], combinedDeck[j]] = [combinedDeck[j], combinedDeck[i]];
        }

        // Draw 7 cards for Saju Pillars
        const pillars = [
            { id: 'love', name: '연애운 (Love)', prefix: '이 카드는 연애운에서 ' },
            { id: 'economy', name: '경제운 (Economy)', prefix: '경제적인 흐름에서 이 카드는 ' },
            { id: 'family', name: '가족관계 (Family)', prefix: '가족 간의 대화와 관계에서 ' },
            { id: 'wealth', name: '재물운 (Wealth)', prefix: '재물의 획득과 유지에 있어 ' },
            { id: 'effort', name: '노력운 (Effort)', prefix: '당신의 끈기와 노력은 ' },
            { id: 'marriage', name: '결혼관 (Marriage)', prefix: '동반자와의 신뢰와 결혼생활에서 ' },
            { id: 'relation', name: '사주관계 (Saju Relation)', prefix: '태어난 사주의 음양오행 기운과 연계되어 ' }
        ];

        pillars.forEach((p, idx) => {
            const cardObj = combinedDeck[idx];
            const isUpright = prng() > 0.5; // Deterministic orientation
            const directionText = isUpright ? '정방향' : '역방향';
            const directionClass = isUpright ? 'badge-upright' : 'badge-reversed';

            const pillarCardEl = document.getElementById(`pillar-${p.id}`);
            const miniCardHolder = pillarCardEl.querySelector('.pillar-mini-card');
            
            miniCardHolder.innerHTML = `
                <div class="card-3d flipped">
                    <!-- FRONT -->
                    <div class="card-face card-front ${cardObj.borderClass} ${cardObj.themeClass} ${isUpright ? '' : 'reversed-rotation'}">
                        <div class="border-decor-layer"></div>
                        <div class="card-content">
                            <div class="card-top-header">
                                <span class="card-number-text">${cardObj.number}</span>
                            </div>
                            <div class="card-art-container">
                                <img src="${cardObj.illustSrc}" alt="${cardObj.title}">
                                <div class="foil-glare"></div>
                            </div>
                            <div class="card-info-footer">
                                <h3 class="card-title-text">${cardObj.title}</h3>
                                <span class="card-type-text">${cardObj.type}</span>
                            </div>
                        </div>
                    </div>
                    <!-- BACK -->
                    <div class="card-face card-back">
                        <div class="back-border-decor"></div>
                        <div class="back-design">
                            <div class="back-center-mandala">
                                <i class="fa-solid fa-compass logo-icon-back"></i>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            const cardTitleEl = pillarCardEl.querySelector('.pillar-card-title');
            const cardDescEl = pillarCardEl.querySelector('.pillar-desc');

            cardTitleEl.innerHTML = `${cardObj.title} <span class="badge ${directionClass}" style="display:inline-flex; font-size:0.6rem; padding: 1px 4px; margin-left: 5px;">${directionText}</span>`;
            cardDescEl.innerHTML = generateFusionInterpretation(p.id, cardObj, isUpright, strongest.name, weakest.name, mbti, blood, hand, face);

            // Populate classic quote
            const quoteEl = pillarCardEl.querySelector('.saju-classic-quote');
            if (quoteEl) {
                quoteEl.classList.remove('hidden');
                quoteEl.querySelector('.quote-hanja').textContent = classicQuotes[idx].hanja;
                quoteEl.querySelector('.quote-hangul').textContent = classicQuotes[idx].hangul;
            }

            // Add tilt effects
            const card3D = miniCardHolder.querySelector('.card-3d');
            card3D.addEventListener('mousemove', (e) => {
                if (!card3D.classList.contains('flipped')) {
                    handleCardMouseMove(e, card3D);
                }
            });
            card3D.addEventListener('mouseleave', () => {
                handleCardMouseLeave(card3D);
            });
            
            // Toggle flip on click
            card3D.addEventListener('click', (e) => {
                e.stopPropagation();
                card3D.classList.toggle('flipped');
                playSound('flip');
            });
        });

        // Generate & Render Synthesis Report (50% Saju/I-Ching + 50% Tarot/MBTI/Physical traits)
        const mbtiDesc = mbtiDescriptions[mbti] || mbti;
        const bloodDesc = bloodDescriptions[blood] || `${blood}형 기질`;
        const handDesc = handDescriptions[hand] || `${hand} 손 모양`;
        const faceDesc = faceDescriptions[face] || `${face}의 관상`;

        sajuSynthesisReport.innerHTML = `
            <strong>[동양적 운명론 - 사주 오행과 주역의 조화 (50%)]</strong><br>
            당신은 태어난 날의 천지 기운 중 <strong>${strongest.name}</strong>의 원초적 활력이 강하게 솟구치는 원국을 타고났으며, 부족한 <strong>${weakest.name}</strong>의 균형을 극복하는 것이 일생의 수양 과제입니다. 이번 분석을 통해 출현한 주역의 괘는 <strong>${hexagram.name} (${hexagram.hanja})</strong>로, "${hexagram.desc}"라는 심오한 동양적 비전을 일러줍니다. 자연의 음양 조화와 순리를 받들어, 당신의 오행 과잉을 통제하고 결핍된 요소를 주변 인맥과 지혜로운 배려로써 상생(相生)해 나간다면 동양 철학이 약속하는 흔들림 없는 대평화와 명예적 성취를 만끽하게 될 것입니다.<br><br>
            <strong>[서양 및 물리적 성향 - 타로 아카나와 물리적 기질의 융합 (50%)]</strong><br>
            이와 완벽한 균형을 이루며, 당신의 의식 속 깊이 자리한 7대 인생 통찰 타로 카드들의 영적 에너지가 현대 심리학적 분석인 <strong>${mbti} (${mbtiDesc})</strong> 성향과 긴밀하게 공명합니다. 또한, 삶의 물리적 행동 지표인 <strong>${bloodDesc}</strong>과 <strong>${handDesc}</strong>의 든든한 복록, 그리고 <strong>${faceDesc}</strong>이 유기적으로 얽히며 동양학이 제시한 길목을 구체적인 현실의 성공적 행동으로 전환해 줍니다. 당신의 MBTI적 강점과 물리적 특질이 서양 타로의 신비로운 [정/역방향] 메시지를 추진력 삼아 작용함으로써, 운명을 창조적으로 극복하고 개척하는 지혜로운 승리자가 될 것입니다.
        `;

        // Reveal containers
        sajuEmptyContainer.classList.add('hidden');
        sajuResultsContainer.classList.remove('hidden');

        // Cascade Reveal animations
        const cards = sajuResultsContainer.querySelectorAll('.card-3d');
        cards.forEach((card, idx) => {
            setTimeout(() => {
                card.classList.remove('flipped');
                playSound('bell');
            }, 1000 + idx * 250);
        });

        showToast('운명 분석 완료! 인생의 7가지 문을 통과하여 운명을 확인하세요.');
    });

        // --- INITIALIZE APPLICATION ---
        loadSavedCards();
        updatePreview();
        updateZodiacDisplay();

        if (sajuMonth) sajuMonth.addEventListener('change', updateZodiacDisplay);
        if (sajuDay) sajuDay.addEventListener('change', updateZodiacDisplay);
    });

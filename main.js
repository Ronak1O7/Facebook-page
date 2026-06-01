// main.js - Application Logic
document.addEventListener('DOMContentLoaded', () => {
    const fader = document.getElementById('crossfader');
    const edmLayer = document.getElementById('edm-layer');
    const weddingLayer = document.getElementById('wedding-layer');
    const landingOverlay = document.getElementById('landing-overlay');
    const hintWedding = document.getElementById('hint-wedding');
    const hintEdm = document.getElementById('hint-edm');

    // Shared Form Elements
    const bookingCard = document.getElementById('booking-card');
    const bookingTitle = document.getElementById('booking-title');
    const submitBtn = document.getElementById('submit-btn');
    const sharedFooter = document.getElementById('shared-footer');

    let audioContext = null;
    let edmOscillator = null;
    let edmGain = null;
    let weddingOscillator = null;
    let weddingGain = null;
    let isAudioInitialized = false;

    // Initialize Web Audio API
    function initAudio() {
        if (isAudioInitialized) return;

        audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // EDM Sound (Deep Synth Bass / Pulse)
        edmOscillator = audioContext.createOscillator();
        edmOscillator.type = 'sawtooth';
        edmOscillator.frequency.value = 55; // A1

        const edmFilter = audioContext.createBiquadFilter();
        edmFilter.type = 'lowpass';
        edmFilter.frequency.value = 400;

        edmGain = audioContext.createGain();
        edmGain.gain.value = 0; // Start at 0 volume

        edmOscillator.connect(edmFilter);
        edmFilter.connect(edmGain);
        edmGain.connect(audioContext.destination);
        edmOscillator.start();

        // Wedding Sound (Warm Ambient Chord)
        weddingOscillator = audioContext.createOscillator();
        weddingOscillator.type = 'sine';
        weddingOscillator.frequency.value = 220; // A3

        // Add a bit of richness
        const weddingOsc2 = audioContext.createOscillator();
        weddingOsc2.type = 'triangle';
        weddingOsc2.frequency.value = 277.18; // C#4

        const weddingOsc3 = audioContext.createOscillator();
        weddingOsc3.type = 'sine';
        weddingOsc3.frequency.value = 329.63; // E4

        weddingGain = audioContext.createGain();
        weddingGain.gain.value = 0; // Start at 0 volume

        weddingOscillator.connect(weddingGain);
        weddingOsc2.connect(weddingGain);
        weddingOsc3.connect(weddingGain);
        weddingGain.connect(audioContext.destination);

        weddingOscillator.start();
        weddingOsc2.start();
        weddingOsc3.start();

        isAudioInitialized = true;

        // Fade out landing overlay
        gsap.to(landingOverlay, {
            opacity: 0,
            duration: 1,
            onComplete: () => {
                landingOverlay.style.display = 'none';
                edmLayer.style.pointerEvents = 'auto';
                weddingLayer.style.pointerEvents = 'auto';
            }
        });
    }

    // Handle Crossfader changes
    function handleFaderChange() {
        if (!isAudioInitialized) {
            initAudio();
            // Need to resume audio context if it was suspended
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
        }

        const value = parseInt(fader.value);

        // Calculate percentages
        // Left (0) = 100% Wedding, Right (100) = 100% EDM
        // Center (50) = 0% Both

        let weddingVolume = 0;
        let edmVolume = 0;
        let weddingOpacity = 0;
        let edmOpacity = 0;

        if (value < 50) {
            // Moving towards Wedding (Left)
            // Value goes from 49 down to 0
            const percentage = (50 - value) / 50; // 0 to 1
            weddingVolume = percentage * 0.3; // Max volume 0.3 to avoid clipping
            weddingOpacity = percentage;

            // Subtle hint fading
            hintWedding.style.color = '#ffffff';
            hintEdm.style.color = '#4b5563'; // gray-600

            // Adapt form styling for Wedding
            bookingCard.className = 'glass p-8 md:p-12 rounded-2xl relative overflow-hidden bg-white/50 border-wedding-gold/20';
            bookingTitle.className = 'text-3xl md:text-4xl font-display font-medium mb-8 text-center transition-colors duration-500 text-wedding-gold';
            submitBtn.className = 'w-full py-4 rounded-full font-bold uppercase tracking-widest transition-all duration-500 bg-wedding-gold text-white hover:bg-gray-900';
            sharedFooter.className = 'mt-12 text-center transition-colors duration-500 text-gray-800';
        } else if (value > 50) {
            // Moving towards EDM (Right)
            // Value goes from 51 up to 100
            const percentage = (value - 50) / 50; // 0 to 1
            edmVolume = percentage * 0.3; // Max volume 0.3
            edmOpacity = percentage;

            hintWedding.style.color = '#4b5563';
            hintEdm.style.color = '#00f0ff'; // neon

            // Adapt form styling for EDM
            bookingCard.className = 'glass-dark p-8 md:p-12 rounded-2xl relative overflow-hidden border-edm-neon/20';
            bookingTitle.className = 'text-3xl md:text-4xl font-display font-bold mb-8 text-center transition-colors duration-500 text-edm-neon';
            submitBtn.className = 'w-full py-4 rounded-full font-bold uppercase tracking-widest transition-all duration-500 bg-edm-neon text-black hover:bg-white';
            sharedFooter.className = 'mt-12 text-center transition-colors duration-500 text-white';
        } else {
            // Exactly 50 (Center)
            hintWedding.style.color = '#9ca3af'; // gray-400
            hintEdm.style.color = '#9ca3af';

            // Reset form styling to neutral
            bookingCard.className = 'glass-dark p-8 md:p-12 rounded-2xl relative overflow-hidden border-gray-600';
            bookingTitle.className = 'text-3xl md:text-4xl font-display font-bold mb-8 text-center transition-colors duration-500 text-white';
            submitBtn.className = 'w-full py-4 rounded-full font-bold uppercase tracking-widest transition-all duration-500 bg-gray-600 text-white';
            sharedFooter.className = 'mt-12 text-center transition-colors duration-500 text-gray-500';
        }

        // Apply Audio Volume (using linear ramp for smooth transitions)
        if (isAudioInitialized) {
            const now = audioContext.currentTime;
            weddingGain.gain.setTargetAtTime(weddingVolume, now, 0.1);
            edmGain.gain.setTargetAtTime(edmVolume, now, 0.1);
        }

        // Apply Visual Opacity
        gsap.to(weddingLayer, { opacity: weddingOpacity, duration: 0.1, overwrite: "auto" });
        gsap.to(edmLayer, { opacity: edmOpacity, duration: 0.1, overwrite: "auto" });

        // Manage z-index so the visible layer is clickable
        if (value < 50) {
            weddingLayer.style.zIndex = 20;
            edmLayer.style.zIndex = 10;
        } else if (value > 50) {
            edmLayer.style.zIndex = 20;
            weddingLayer.style.zIndex = 10;
        } else {
            weddingLayer.style.zIndex = 10;
            edmLayer.style.zIndex = 10;
        }
    }

    // Event Listeners
    fader.addEventListener('input', handleFaderChange);

    // Allow clicking anywhere to unlock audio as a fallback
    document.body.addEventListener('click', () => {
        if (!isAudioInitialized) {
            initAudio();
            if (audioContext && audioContext.state === 'suspended') {
                audioContext.resume();
            }
            // Trigger fader calculation to set initial state based on current fader position
            handleFaderChange();
        }
    }, { once: true });
});
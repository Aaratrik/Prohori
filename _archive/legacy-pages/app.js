document.addEventListener('DOMContentLoaded', () => {
    const sosBtn = document.getElementById('sosBtn');
    
    // Add visual feedback to SOS button click
    sosBtn.addEventListener('click', () => {
        // Haptic feedback if supported on mobile
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100]);
        }
        
        alert('Phase 1: SOS system will be implemented in Phase 4.');
    });

    // Add click listeners to module cards
    const cards = document.querySelectorAll('.module-card');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const moduleName = card.querySelector('span').innerText;
            console.log(`Navigating to ${moduleName}`);
            // Provide a temporary visual cue
            card.style.transform = 'scale(0.95)';
            setTimeout(() => {
                card.style.transform = '';
                if (moduleName === 'Family') {
                    window.location.href = 'contacts.html';
                }
            }, 150);
        });
    });
});

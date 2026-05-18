document.addEventListener('DOMContentLoaded', () => {
    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Handle view initialization
    showView('home');
});

// View Switching Logic
function showView(viewId) {
    // Hide all views
    const views = document.querySelectorAll('.view');
    views.forEach(view => {
        view.classList.remove('active-view');
        // Small delay before display none for transition effect
        setTimeout(() => {
            if(!view.classList.contains('active-view')) {
                view.style.display = 'none';
            }
        }, 400);
    });

    // Show selected view
    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) {
        targetView.style.display = 'block';
        // Small delay to allow display:block to apply before opacity transition
        setTimeout(() => {
            targetView.classList.add('active-view');
        }, 50);
    }

    // Scroll to top when changing views
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Cart Drawer Toggle
let isCartOpen = false;

function toggleCart() {
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');

    isCartOpen = !isCartOpen;

    if (isCartOpen) {
        cartOverlay.classList.remove('hidden');
        // Small delay for transition
        setTimeout(() => {
            cartOverlay.classList.remove('opacity-0');
            cartDrawer.classList.remove('translate-x-full');
        }, 10);
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    } else {
        cartOverlay.classList.add('opacity-0');
        cartDrawer.classList.add('translate-x-full');
        setTimeout(() => {
            cartOverlay.classList.add('hidden');
        }, 300); // match transition duration
        document.body.style.overflow = '';
    }
}
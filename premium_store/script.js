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
            if (cartDrawer) cartDrawer.classList.remove('translate-x-full');
        }, 10);
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    } else {
        cartOverlay.classList.add('opacity-0');
        if (cartDrawer) cartDrawer.classList.add('translate-x-full');
        setTimeout(() => {
            cartOverlay.classList.add('hidden');
        }, 300); // match transition duration
        document.body.style.overflow = '';
    }
}

// Cart State
function escapeHtml(unsafe) {
    return (unsafe || '').toString()
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}
let cart = [];

function updateCartUI() {
    const container = document.getElementById('cart-items-container');
    const emptyMsg = document.getElementById('empty-cart-msg');
    const navBadge = document.getElementById('nav-cart-badge');
    const titleCount = document.getElementById('cart-title-count');
    const totalPriceEl = document.getElementById('cart-total-price');

    // Update counts
    const count = cart.length;
    if (navBadge) {
        navBadge.textContent = count;
        if (count > 0) {
            navBadge.classList.remove('hidden');
        } else {
            navBadge.classList.add('hidden');
        }
    }
    if (titleCount) titleCount.textContent = count;

    // Calculate total
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    if (totalPriceEl) totalPriceEl.textContent = `$${total.toFixed(2)}`;

    // Render items
    if (count === 0) {
        if(container) container.innerHTML = '<div id="empty-cart-msg" class="text-center text-gray-500 mt-10">Your cart is empty.</div>';
        return;
    }

    let html = '';
    cart.forEach((item, index) => {
        html += `
        <div class="flex gap-4">
            <div class="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border border-white/5">
                <img src="${item.image}" class="w-full h-full object-cover">
            </div>
            <div class="flex-grow flex flex-col justify-between">
                <div>
                    <h4 class="font-medium text-sm line-clamp-2">${escapeHtml(item.title)}</h4>
                    <p class="text-xs text-gray-500 mt-1">Standard License</p>
                </div>
                <div class="flex justify-between items-center">
                    <span class="font-bold">$${item.price.toFixed(2)}</span>
                    <button class="text-gray-500 hover:text-red-400 text-sm transition-colors" onclick="removeFromCart(${index})">Remove</button>
                </div>
            </div>
        </div>
        `;
    });

    if(container) container.innerHTML = html;
}

function addToCart(item) {
    cart.push(item);
    updateCartUI();

    // Show toast or open cart
    if (!isCartOpen) {
        toggleCart();
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}


function addToCartFromCard(btnElement) {
    // Traverse DOM to find product info
    const card = btnElement.closest('.group');
    if (!card) { console.error("No card found"); return; }

    const imgEl = card.querySelector('img');
    const titleEl = card.querySelector('h3');
    const priceEl = card.querySelector('.font-bold.text-lg');

    const img = imgEl ? imgEl.src : '';
    const title = titleEl ? titleEl.textContent.trim() : 'Product';
    let price = 0;
    if (priceEl) {
        const priceStr = priceEl.textContent.replace('$', '').trim();
        price = parseFloat(priceStr) || 0;
    }

    addToCart({ title, price, image: img });
}

function addToCartFromDetails() {
    // Hardcoded for the details page for now
    const title = document.querySelector('#view-product-details h1, #view-product h1').textContent.trim();
    const priceStr = document.querySelector('#view-product-details .text-4xl.font-bold, #view-product .text-4xl.font-bold').textContent.replace('$', '').trim();
    const price = parseFloat(priceStr);
    const img = document.querySelector('#view-product-details img, #view-product img').src;

    addToCart({ title, price, image: img });
}

function showProductDetails(cardElement) {
    const title = cardElement.querySelector('h3').textContent;
    const priceStr = cardElement.querySelector('span.text-lg.font-bold.text-white.ml-2').textContent;
    const imgUrl = cardElement.querySelector('img').src;

    // Update the product view with these details
    const productView = document.getElementById('view-product');
    if(!productView) return;

    productView.querySelector('h1').textContent = title;

    // Handle price which has a span in the details page
    const priceEl = productView.querySelector('.text-4xl.font-bold');
    if(priceEl) {
        priceEl.innerHTML = priceStr + '<span class="text-lg text-gray-500 font-normal ml-1">.00</span>';
    }

    // Update main image and gallery thumbnails
    const mainImg = productView.querySelector('img.object-cover');
    if (mainImg) mainImg.src = imgUrl;

    const thumbnails = productView.querySelectorAll('.hide-scrollbar img.object-cover');
    if (thumbnails.length > 0) thumbnails[0].src = imgUrl;

    showView('product');
    window.scrollTo(0, 0);
}

function filterProducts() {
    const input = document.getElementById('search-input');
    if(!input) return;
    const filter = input.value.toLowerCase();

    // Switch to home view to show results
    if (document.getElementById('view-home') && !document.getElementById('view-home').classList.contains('active-view')) {
        showView('home');
    }

    const cards = document.querySelectorAll('#view-home section > .group');
    cards.forEach(card => {
        const title = card.querySelector('h3');
        if (title && title.textContent.toLowerCase().includes(filter)) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }
    });
}

function toggleHeart(el) {
    if (el.classList.contains('ri-heart-line')) {
        el.classList.remove('ri-heart-line');
        el.classList.add('ri-heart-fill', 'text-red-500');
    } else {
        el.classList.add('ri-heart-line');
        el.classList.remove('ri-heart-fill', 'text-red-500');
    }
}

function toggleAddProductModal() {
    const modal = document.getElementById('add-product-modal');
    if (!modal) return;

    if (modal.classList.contains('hidden')) {
        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.classList.remove('opacity-0');
            modal.querySelector('.glass-panel').classList.remove('scale-95');
        }, 10);
    } else {
        modal.classList.add('opacity-0');
        modal.querySelector('.glass-panel').classList.add('scale-95');
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 300);
    }
}

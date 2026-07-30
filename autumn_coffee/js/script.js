/* ==========================================================================
   AUTUMN COFFEE - INTERACTION & CART LOGIC (THUẦN VIỆT)
   ========================================================================== */

// Global Cart State
let cartState = [];

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMenuTabs();
  initReservationModal();
  initCartDrawer();
  initSmoothScroll();
});

/* ==========================================================================
   1. NAVBAR & MOBILE MENU LOGIC
   ========================================================================== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Sticky Scroll Behavior
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Hamburger Toggle
  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', () => {
      hamburgerBtn.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    // Close mobile menu on clicking links
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburgerBtn.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }
}

/* ==========================================================================
   2. MENU CATEGORY TAB FILTERING
   ========================================================================== */
function initMenuTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const menuCards = document.querySelectorAll('.menu-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.getAttribute('data-category');

      menuCards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (category === 'all' || cardCat === category) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.4s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   3. GIỎ HÀNG & SIDE CART DRAWER
   ========================================================================== */
function initCartDrawer() {
  const cartTrigger = document.getElementById('cart-trigger');
  const cartBackdrop = document.getElementById('cart-drawer-backdrop');
  const cartCloseBtn = document.getElementById('cart-close-btn');
  const checkoutBtn = document.getElementById('btn-cart-checkout');
  const addToCartBtns = document.querySelectorAll('.btn-add-to-cart');

  // Toggle Cart Drawer
  if (cartTrigger && cartBackdrop) {
    cartTrigger.addEventListener('click', () => openCart());
  }

  if (cartCloseBtn) {
    cartCloseBtn.addEventListener('click', () => closeCart());
  }

  if (cartBackdrop) {
    cartBackdrop.addEventListener('click', (e) => {
      if (e.target === cartBackdrop) closeCart();
    });
  }

  function openCart() {
    cartBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
    renderCart();
  }

  function closeCart() {
    cartBackdrop.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Add to Cart Handlers
  addToCartBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-id');
      const name = btn.getAttribute('data-name');
      const price = parseInt(btn.getAttribute('data-price'), 10) || 0;
      const image = btn.getAttribute('data-image');

      addToCart({ id, name, price, image });
    });
  });

  // Checkout Handler
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cartState.length === 0) {
        showToast('Giỏ hàng của bạn đang trống! Vui lòng chọn món trước khi thanh toán.', 'info');
        return;
      }
      
      const totalPriceFormatted = formatMoney(getCartTotal());
      showToast(`Đặt món thành công! Tổng tiền: ${totalPriceFormatted}. Nhân viên Autumn Coffee sẽ phục vụ bạn tại bàn trong chốc lát.`, 'success');
      
      cartState = [];
      updateCartBadge();
      renderCart();
      closeCart();
    });
  }
}

// Add Item to Cart Array
function addToCart(item) {
  const existingItem = cartState.find(i => i.id === item.id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cartState.push({ ...item, quantity: 1 });
  }

  updateCartBadge();
  showToast(`Đã thêm "${item.name}" vào giỏ hàng!`, 'success');
}

// Update Cart Badge Count
function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;

  const totalQty = cartState.reduce((sum, i) => sum + i.quantity, 0);
  badge.textContent = totalQty;

  // Pulse animation effect
  badge.style.transform = 'scale(1.3)';
  setTimeout(() => {
    badge.style.transform = 'scale(1)';
  }, 200);
}

// Calculate Total Amount
function getCartTotal() {
  return cartState.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Render Side Cart Items
function renderCart() {
  const cartBody = document.getElementById('cart-drawer-body');
  const totalPriceElem = document.getElementById('cart-total-price');
  if (!cartBody) return;

  if (cartState.length === 0) {
    cartBody.innerHTML = `
      <div class="cart-empty-state">
        <i class="fa-solid fa-basket-shopping cart-empty-icon"></i>
        <p>Giỏ hàng của bạn đang trống.</p>
        <small style="color: var(--color-text-muted);">Hãy chọn một thức uống ấm áp để thưởng thức nhé!</small>
      </div>
    `;
    if (totalPriceElem) totalPriceElem.textContent = '0đ';
    return;
  }

  let html = '';
  cartState.forEach(item => {
    html += `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatMoney(item.price)}</div>
          <div class="cart-qty-ctrl">
            <button class="qty-btn" onclick="changeQty('${item.id}', -1)" aria-label="Giảm số lượng">-</button>
            <span class="qty-count">${item.quantity}</span>
            <button class="qty-btn" onclick="changeQty('${item.id}', 1)" aria-label="Tăng số lượng">+</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="removeCartItem('${item.id}')" title="Xóa món">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `;
  });

  cartBody.innerHTML = html;

  if (totalPriceElem) {
    totalPriceElem.textContent = formatMoney(getCartTotal());
  }
}

// Change Item Quantity
window.changeQty = function(id, delta) {
  const item = cartState.find(i => i.id === id);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    removeCartItem(id);
  } else {
    updateCartBadge();
    renderCart();
  }
};

// Remove Item from Cart
window.removeCartItem = function(id) {
  cartState = cartState.filter(i => i.id !== id);
  updateCartBadge();
  renderCart();
  showToast('Đã xóa món khỏi giỏ hàng.', 'info');
};

// Helper: Format Money
function formatMoney(amount) {
  return amount.toLocaleString('vi-VN') + 'đ';
}

/* ==========================================================================
   4. MODAL ĐẶT BÀN
   ========================================================================== */
function initReservationModal() {
  const modal = document.getElementById('reservation-modal');
  const modalClose = document.getElementById('modal-close');
  const resForm = document.getElementById('reservation-form');
  
  const openModalBtns = [
    document.getElementById('btn-reserve-nav'),
    document.getElementById('btn-reserve-nav-mobile'),
    document.getElementById('btn-hero-reserve'),
    document.getElementById('btn-banner-reserve')
  ];

  openModalBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
      });
    }
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  function openModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (resForm) {
    resForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('res-name').value;
      const phone = document.getElementById('res-phone').value;
      const date = document.getElementById('res-date').value;
      const time = document.getElementById('res-time').value;

      closeModal();
      resForm.reset();

      showToast(`Cảm ơn ${name}! Bạn đã đặt bàn thành công ngày ${date} lúc ${time}. Autumn Coffee sẽ gọi điện xác nhận tới số ${phone}.`, 'success');
    });
  }
}

/* ==========================================================================
   5. THÔNG BÁO TOAST
   ========================================================================== */
function showToast(message, type = 'info') {
  const toastContainer = document.getElementById('toast-container');
  if (!toastContainer) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-info';

  toast.innerHTML = `
    <i class="fa-solid ${icon}" style="color: var(--color-accent); font-size: 1.2rem;"></i>
    <div>${message}</div>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4500);
}

/* ==========================================================================
   6. SMOOTH SCROLL SPY
   ========================================================================== */
function initSmoothScroll() {
  const sections = document.querySelectorAll('section, footer');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* ============================================================
   Smaya Hotel Thirthahalli — Interactive Menu & WhatsApp Order
   Update WHATSAPP_NUMBER below with your real 10-digit number
   ============================================================ */

const WHATSAPP_NUMBER = '919845000000'; // Replace with real WhatsApp number (with 91 prefix)

document.addEventListener('DOMContentLoaded', () => {
  // Set current year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile Menu Toggle ---------- */
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
      });
    });
  }

  /* ---------- Menu Category Filtering ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuCards = document.querySelectorAll('.menu-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      menuCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !matches);
      });
    });
  });

  /* ---------- Scroll Reveal Animation ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- WhatsApp Order Bag ---------- */
  const cart = new Map(); // name -> qty

  const openCartBtn = document.getElementById('openCartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const cartItemsEl = document.getElementById('cartItems');
  const cartCountEl = document.getElementById('cartCount');
  const sendWhatsAppBtn = document.getElementById('sendWhatsAppBtn');
  const customerNameInput = document.getElementById('customerName');

  function openCart() {
    cartDrawer.classList.add('open');
    drawerBackdrop.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    drawerBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeCart() {
    cartDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    drawerBackdrop.setAttribute('aria-hidden', 'true');
  }

  function renderCart() {
    let totalItems = 0;

    if (cart.size === 0) {
      cartItemsEl.innerHTML =
        '<p class="cart-empty">Your bag is empty. Tap <strong>+ Add</strong> on any dish from the menu.</p>';
      cartCountEl.textContent = '0';
      return;
    }

    const fragment = document.createDocumentFragment();
    cart.forEach((qty, name) => {
      totalItems += qty;

      const row = document.createElement('div');
      row.className = 'cart-row';
      row.innerHTML = `
        <div class="cart-row-info">
          <strong>${name}</strong>
          <span>Qty: ${qty}</span>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" type="button" data-action="dec" data-name="${name}" aria-label="Decrease quantity">−</button>
          <span>${qty}</span>
          <button class="qty-btn" type="button" data-action="inc" data-name="${name}" aria-label="Increase quantity">+</button>
        </div>
      `;
      fragment.appendChild(row);
    });

    cartItemsEl.innerHTML = '';
    cartItemsEl.appendChild(fragment);
    cartCountEl.textContent = String(totalItems);
  }

  document.querySelectorAll('.add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      if (!name) return;

      cart.set(name, (cart.get(name) || 0) + 1);
      renderCart();

      const original = btn.textContent;
      btn.textContent = 'Added ✓';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 650);
    });
  });

  cartItemsEl.addEventListener('click', (e) => {
    const target = e.target.closest('.qty-btn');
    if (!target) return;
    const name = target.dataset.name;
    const action = target.dataset.action;
    const qty = cart.get(name);
    if (!qty) return;

    if (action === 'inc') {
      cart.set(name, qty + 1);
    } else if (action === 'dec') {
      if (qty - 1 <= 0) {
        cart.delete(name);
      } else {
        cart.set(name, qty - 1);
      }
    }
    renderCart();
  });

  openCartBtn?.addEventListener('click', openCart);
  closeCartBtn?.addEventListener('click', closeCart);
  drawerBackdrop?.addEventListener('click', closeCart);

  sendWhatsAppBtn?.addEventListener('click', () => {
    if (cart.size === 0) {
      openCart();
      return;
    }

    const orderType =
      document.querySelector('input[name="orderType"]:checked')?.value || 'Takeaway Parcel';
    const customerName = customerNameInput?.value.trim();

    let lines = ['Namaskara Smaya Hotel! I would like to place an order:', ''];
    lines.push(`Type: ${orderType}`);
    if (customerName) lines.push(`Name: ${customerName}`);
    lines.push('');

    cart.forEach((qty, name) => {
      lines.push(`• ${name} × ${qty}`);
    });

    lines.push('');
    lines.push('Please confirm availability and timing.');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
  });
});

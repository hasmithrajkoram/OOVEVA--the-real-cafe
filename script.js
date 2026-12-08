/* ==========================================================================
   OOVEVA Cafe — Shared Vanilla JavaScript
   Handles mobile navigation, menu filtering, address copy, and form validation.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initMenuFilters();
  initCopyAddress();
  initInquiryForm();
});

/* ---------- 1. Responsive Mobile Navigation ---------- */
function initMobileNav() {
  const toggleBtn = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-navigation');
  const header = document.querySelector('.site-header');

  if (!toggleBtn || !nav) return;

  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  // Close drawer when selecting a navigation link
  nav.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close drawer on Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      toggleBtn.focus();
    }
  });

  // Close drawer when clicking outside the header
  document.addEventListener('click', (event) => {
    if (header && !header.contains(event.target) && nav.classList.contains('is-open')) {
      closeMenu();
    }
  });

  // Reset mobile drawer state if viewport widens to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && nav.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

/* ---------- 2. Menu Category Filter Buttons (menu.html) ---------- */
function initMenuFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const categoryGroups = document.querySelectorAll('.menu-category-group');
  const statusEl = document.getElementById('menu-filter-status');

  if (!filterButtons.length || !categoryGroups.length) return;

  const applyFilter = (selectedFilter) => {
    let visibleItemsCount = 0;

    categoryGroups.forEach((group) => {
      const groupCategory = group.getAttribute('data-category');
      const shouldShow = selectedFilter === 'all' || groupCategory === selectedFilter;

      group.classList.toggle('is-hidden', !shouldShow);

      if (shouldShow) {
        visibleItemsCount += group.querySelectorAll('.menu-item-card').length;
      }
    });

    filterButtons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-filter') === selectedFilter;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    if (statusEl) {
      const activeButton = Array.from(filterButtons).find(
        (btn) => btn.getAttribute('data-filter') === selectedFilter
      );
      const label = activeButton ? activeButton.textContent.trim() : 'All';
      statusEl.textContent =
        selectedFilter === 'all'
          ? `Showing all categories (${visibleItemsCount} items)`
          : `Showing ${label} (${visibleItemsCount} items)`;
    }
  };

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filterValue = button.getAttribute('data-filter') || 'all';
      applyFilter(filterValue);
    });
  });
}

/* ---------- 3. One-Click Copy Address Button (visit.html) ---------- */
function initCopyAddress() {
  const copyBtn = document.getElementById('copy-address-btn');
  const feedbackEl = document.getElementById('copy-feedback');

  if (!copyBtn || !feedbackEl) return;

  let feedbackTimer = null;

  const showCopyMessage = (message) => {
    feedbackEl.textContent = message;
    if (feedbackTimer) {
      clearTimeout(feedbackTimer);
    }
    feedbackTimer = setTimeout(() => {
      feedbackEl.textContent = '';
    }, 3000);
  };

  const fallbackCopyText = (text) => {
    const tempTextarea = document.createElement('textarea');
    tempTextarea.value = text;
    tempTextarea.setAttribute('readonly', '');
    tempTextarea.style.position = 'absolute';
    tempTextarea.style.left = '-9999px';
    document.body.appendChild(tempTextarea);
    tempTextarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(tempTextarea);
    return copied;
  };

  copyBtn.addEventListener('click', async () => {
    const addressText = copyBtn.getAttribute('data-copy-text') || '';
    if (!addressText) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(addressText);
      } else if (!fallbackCopyText(addressText)) {
        throw new Error('Copy unavailable');
      }
      showCopyMessage('Address copied!');
    } catch {
      if (fallbackCopyText(addressText)) {
        showCopyMessage('Address copied!');
      } else {
        showCopyMessage('Please copy the address above manually.');
      }
    }
  });
}

/* ---------- 4. Contact & Table Inquiry Form Validation (visit.html) ---------- */
function initInquiryForm() {
  const form = document.getElementById('inquiry-form');
  if (!form) return;

  const nameInput = document.getElementById('guest-name');
  const emailInput = document.getElementById('guest-email');
  const topicSelect = document.getElementById('party-size');
  const messageInput = document.getElementById('guest-message');
  const confirmationEl = document.getElementById('form-confirmation');

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setFieldError = (inputEl, errorId, message) => {
    const fieldWrapper = inputEl.closest('.form-field');
    const errorEl = document.getElementById(errorId);

    if (fieldWrapper) {
      fieldWrapper.classList.toggle('has-error', Boolean(message));
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  };

  const clearErrorOnInput = (inputEl, errorId) => {
    inputEl.addEventListener('input', () => {
      setFieldError(inputEl, errorId, '');
    });
  };

  clearErrorOnInput(nameInput, 'error-name');
  clearErrorOnInput(emailInput, 'error-email');
  clearErrorOnInput(messageInput, 'error-message');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (confirmationEl) {
      confirmationEl.classList.remove('is-visible');
      confirmationEl.textContent = '';
    }

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();

    let firstInvalidField = null;

    if (nameVal.length < 2) {
      setFieldError(nameInput, 'error-name', 'Please enter your name (at least 2 characters).');
      firstInvalidField = firstInvalidField || nameInput;
    } else {
      setFieldError(nameInput, 'error-name', '');
    }

    if (!emailPattern.test(emailVal)) {
      setFieldError(emailInput, 'error-email', 'Please enter a valid email address.');
      firstInvalidField = firstInvalidField || emailInput;
    } else {
      setFieldError(emailInput, 'error-email', '');
    }

    if (messageVal.length < 8) {
      setFieldError(
        messageInput,
        'error-message',
        'Please include a short note (at least 8 characters).'
      );
      firstInvalidField = firstInvalidField || messageInput;
    } else {
      setFieldError(messageInput, 'error-message', '');
    }

    if (firstInvalidField) {
      firstInvalidField.focus();
      return;
    }

    const topicVal = topicSelect ? topicSelect.value : 'Inquiry';

    if (confirmationEl) {
      confirmationEl.textContent = `Thank you, ${nameVal}! Your ${topicVal.toLowerCase()} note has been received—we look forward to welcoming you at OOVEVA.`;
      confirmationEl.classList.add('is-visible');
    }

    form.reset();
  });
}

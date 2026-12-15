'use strict';

/* ===== Диагностический скрипт ===== */
function initDiagnostics() {
    const components = document.querySelectorAll('[data-component]');
    console.log('Интерактивные компоненты:', components.length);
    components.forEach(function (c) {
        console.log('  -', c.dataset.component, c);
    });
    console.log('FAQ элементов:', document.querySelectorAll('[data-faq]').length);
    console.log('Карточек товаров:', document.querySelectorAll('[data-product]').length);
    console.log('Категорий:', document.querySelectorAll('[data-category]').length);
}

/* ===== 1. МЕНЮ (бургер) ===== */
function initMenu() {
    const button = document.querySelector('[data-menu-toggle]');
    const menu = document.querySelector('[data-menu]');
    if (!button || !menu) return;

    const closeMenu = () => {
        menu.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
    };

    button.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('is-open');
        button.setAttribute('aria-expanded', String(isOpen));
    });

    menu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeMenu();
    });
}

/* ===== 2. ТАБЫ ===== */
function initTabs(onTabChange) {
    const tabs = document.querySelectorAll('.products__tab[data-tab]');
    const slides = document.querySelectorAll('.carousel__slide');
    if (!tabs.length || !slides.length) return;

    tabs.forEach((tab) => {
        tab.addEventListener('click', (event) => {
            event.preventDefault();
            const target = tab.dataset.tab;

            tabs.forEach((item) => {
                const isActive = item === tab;
                item.classList.toggle('is-active', isActive);
                item.setAttribute('aria-selected', String(isActive));
            });

            slides.forEach((slide) => {
                slide.hidden = slide.dataset.slideGroup !== target;
            });

            if (typeof onTabChange === 'function') onTabChange();
        });
    });
}

/* ===== 3. АККОРДЕОН (только один открыт) ===== */
function initAccordion() {
    document.querySelectorAll('[data-accordion]').forEach((accordion) => {
        const buttons = accordion.querySelectorAll('[data-accordion-button]');
        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                const item = button.closest('.faq-item');
                const content = item.querySelector('[data-accordion-content]');
                const willOpen = button.getAttribute('aria-expanded') !== 'true';

                // Сначала закрываем все
                buttons.forEach((other) => {
                    const otherItem = other.closest('.faq-item');
                    other.setAttribute('aria-expanded', 'false');
                    other.querySelector('.faq-item__icon').textContent = '+';
                    otherItem.classList.remove('is-open');
                    otherItem.querySelector('[data-accordion-content]').hidden = true;
                });

                // Затем открываем нажатый, если он был закрыт
                if (willOpen) {
                    button.setAttribute('aria-expanded', 'true');
                    button.querySelector('.faq-item__icon').textContent = '−';
                    item.classList.add('is-open');
                    content.hidden = false;
                }
            });
        });
    });
}

/* ===== 4. СЛАЙДЕР (карусель + счётчик) ===== */
function initSlider() {
    const slides = document.querySelectorAll('.carousel__slide');
    const track = document.querySelector('[data-carousel-track]');
    const prevBtn = document.querySelector('[data-slider-prev]');
    const nextBtn = document.querySelector('[data-slider-next]');
    const counter = document.querySelector('[data-slider-counter]');
    const dotsContainer = document.querySelector('[data-carousel-dots]');
    const dots = dotsContainer ? dotsContainer.querySelectorAll('.carousel__dot') : [];
    if (!track || !slides.length) return;

    let currentIndex = 0;

    const showSlide = (index) => {
        currentIndex = (index + slides.length) % slides.length;
        track.style.transform = 'translateX(-' + (currentIndex * 100) + '%)';
        if (counter) {
            counter.textContent = (currentIndex + 1) + ' / ' + slides.length;
        }
        dots.forEach((dot, i) => dot.classList.toggle('is-active', i === currentIndex));
    };

    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => showSlide(i)));

    showSlide(0);

    // Сброс позиции при смене таба
    return () => showSlide(0);
}

/* ===== 5. МОДАЛЬНОЕ ОКНО ===== */
function initModal() {
    const modal = document.querySelector('[data-modal]');
    const openButtons = document.querySelectorAll('[data-modal-open]');
    const closeButton = document.querySelector('[data-modal-close]');
    if (!modal || !closeButton) return;

    let lastFocusedElement = null;

    openButtons.forEach((button) => {
        button.addEventListener('click', () => {
            lastFocusedElement = button;
            modal.showModal();
        });
    });

    const closeModal = () => {
        modal.close();
        if (lastFocusedElement) lastFocusedElement.focus();
    };

    closeButton.addEventListener('click', closeModal);

    // Клик по затемнению (по самому dialog вне содержимого)
    modal.addEventListener('click', (event) => {
        if (event.target === modal) closeModal();
    });

    // Enter в форме модалки — просто закрываем
    const modalForm = modal.querySelector('[data-modal-form]');
    if (modalForm) {
        modalForm.addEventListener('submit', (event) => {
            event.preventDefault();
            closeModal();
        });
    }
}

/* ===== 6. КУКИ-УВЕДОМЛЕНИЕ ===== */
function initCookies() {
    const banner = document.querySelector('[data-cookie]');
    if (!banner) return;

    const accept = banner.querySelector('[data-cookie-accept]');
    const decline = banner.querySelector('[data-cookie-decline]');

    const hide = () => { banner.hidden = true; };
    if (accept) accept.addEventListener('click', hide);
    if (decline) decline.addEventListener('click', hide);
}

/* ===== 7. ФОРМА С ВАЛИДАЦИЕЙ ===== */
function initForm() {
    const form = document.querySelector('[data-form]');
    const message = document.querySelector('[data-form-message]');
    if (!form || !message) return;

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const email = form.elements.email.value.trim();
        const hasAgreement = form.elements.agreement.checked;
        const isEmailValid = email.includes('@') && email.includes('.');

        message.classList.remove('is-error', 'is-success');

        if (!email) {
            message.textContent = 'Введите e-mail.';
            message.classList.add('is-error');
            return;
        }
        if (!isEmailValid) {
            message.textContent = 'Проверьте формат e-mail.';
            message.classList.add('is-error');
            return;
        }
        if (!hasAgreement) {
            message.textContent = 'Отметьте согласие на обработку данных.';
            message.classList.add('is-error');
            return;
        }

        message.textContent = 'Спасибо! Форма заполнена успешно. Отправка на сервер не выполнялась.';
        message.classList.add('is-success');
        form.reset();
    });
}

/* ===== 8. Кнопки без действия ===== */
function initDummyButtons() {
    document.querySelectorAll('[data-action="add-to-cart"], .product-card__wishlist').forEach((btn) => {
        btn.addEventListener('click', (event) => event.preventDefault());
    });
}

/* ===== Запуск ===== */
document.addEventListener('DOMContentLoaded', function () {
    initDiagnostics();
    initMenu();
    initTabs();
    initAccordion();
    const resetSlider = initSlider();
    initModal();
    initCookies();
    initForm();
    initDummyButtons();

    // При смене таба сбрасываем карусель
    document.querySelectorAll('.products__tab[data-tab]').forEach((tab) => {
        tab.addEventListener('click', () => {
            if (typeof resetSlider === 'function') resetSlider();
        });
    });
});
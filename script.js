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
    const button = document.querySelector('[data-menu-toggle]') ||
                   document.querySelector('[data-toggle="menu"]');
    const menu = document.querySelector('[data-menu]') ||
                 document.querySelector('.header__nav');
    if (!button || !menu) return;

    const closeMenu = () => {
        menu.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
    };

    button.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('is-open');
        button.setAttribute('aria-expanded', String(isOpen));
    });

    // Клик по ссылке закрывает мобильное меню
    menu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    // При переходе на desktop сбрасываем мобильное состояние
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

/* ===== 3. АККОРДЕОН (одновременно открыт только один) ===== */
function initAccordion() {
    let containers = document.querySelectorAll('[data-accordion]');

    // Фолбэк для старого HTML без data-accordion
    if (!containers.length) {
        const list = document.querySelector('.faq__list');
        if (list) containers = [list];
    }

    containers.forEach((accordion) => {
        const items = accordion.querySelectorAll('.faq-item');

        items.forEach((item) => {
            const trigger = item.querySelector('.faq-item__trigger');
            const answer = item.querySelector('.faq-item__answer');
            const icon = item.querySelector('.faq-item__icon');
            if (!trigger || !answer) return;

            trigger.addEventListener('click', () => {
                const willOpen = trigger.getAttribute('aria-expanded') !== 'true';

                // Сначала закрываем все пункты
                items.forEach((other) => {
                    const otherTrigger = other.querySelector('.faq-item__trigger');
                    const otherAnswer = other.querySelector('.faq-item__answer');
                    const otherIcon = other.querySelector('.faq-item__icon');
                    if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
                    if (otherAnswer) otherAnswer.hidden = true;
                    if (otherIcon) otherIcon.textContent = '+';
                    other.classList.remove('is-open');
                });

                // Затем открываем нажатый, если он был закрыт
                if (willOpen) {
                    trigger.setAttribute('aria-expanded', 'true');
                    answer.hidden = false;
                    item.classList.add('is-open');
                    if (icon) icon.textContent = '−';
                }
            });
        });
    });
}

/* ===== 4. СЛАЙДЕР (большая карточка + peek, счётчик, цикл) ===== */
function initSlider() {
    const track = document.querySelector('[data-carousel-track]');
    const prevBtn = document.querySelector('[data-slider-prev]') ||
                    document.querySelector('.carousel__arrow--prev');
    const nextBtn = document.querySelector('[data-slider-next]') ||
                    document.querySelector('.carousel__arrow--next');
    const counter = document.querySelector('[data-slider-counter]');
    const dotsWrap = document.querySelector('[data-carousel-dots]');
    if (!track) return;

    const GAP = 24;
    let cards = [];
    let dots = [];
    let index = 0;

    function getActiveCards() {
        const group = track.querySelector('.carousel__slide:not([hidden])');
        return group ? Array.from(group.querySelectorAll('.product-card')) : [];
    }

    function buildDots() {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = '';
        cards.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'carousel__dot';
            dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
            dot.addEventListener('click', () => show(i));
            dotsWrap.appendChild(dot);
        });
        dots = Array.from(dotsWrap.children);
    }

    function show(i) {
        if (!cards.length) return;
        // Циклический переход: после последней — первая, перед первой — последняя
        index = (i + cards.length) % cards.length;
        const step = cards[0].offsetWidth + GAP;
        track.style.transform = 'translateX(-' + (index * step) + 'px)';

        if (counter) {
            counter.textContent = (index + 1) + ' / ' + cards.length;
        }
        dots.forEach((dot, di) => dot.classList.toggle('is-active', di === index));
    }

    function refresh() {
        cards = getActiveCards();
        buildDots();
        index = 0;
        show(0);
    }

    if (prevBtn) prevBtn.addEventListener('click', () => show(index - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => show(index + 1));
    window.addEventListener('resize', () => show(index));

    refresh();

    // Возвращаем функцию сброса — её вызовет initTabs при смене таба
    return refresh;
}

/* ===== 5. МОДАЛЬНОЕ ОКНО ===== */
function initModal() {
    const modal = document.querySelector('[data-modal]');
    const openButtons = document.querySelectorAll('[data-modal-open]');
    const closeButton = document.querySelector('[data-modal-close]');
    if (!modal || !closeButton || !openButtons.length) return;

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

    // Отправка формы внутри модалки — просто закрываем
    const modalForm = modal.querySelector('form');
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
    const form = document.querySelector('[data-form]') ||
                 document.querySelector('[data-form="subscribe"]');
    const message = document.querySelector('[data-form-message]') ||
                    document.querySelector('[data-message="subscribe"]');
    if (!form || !message) return;

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        const emailInput = form.querySelector('input[type="email"]');
        const agreementInput = form.querySelector('input[type="checkbox"]');

        const email = emailInput ? emailInput.value.trim() : '';
        const hasAgreement = agreementInput ? agreementInput.checked : true;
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
    document.querySelectorAll('[data-action="add-to-cart"], .product-card__wishlist')
        .forEach((btn) => {
            btn.addEventListener('click', (event) => event.preventDefault());
        });
}

/* ===== 9. Подсветка активного пункта меню при скролле ===== */
function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;

    function updateActiveLink() {
        const scrollPos = window.scrollY + 120;
        sections.forEach((section) => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            const link = document.querySelector('.nav-list__link[href="#' + id + '"]');
            if (link) {
                link.classList.toggle('is-active', scrollPos >= top && scrollPos < top + height);
            }
        });
    }

    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();
}

/* ===== Запуск всех компонентов ===== */
document.addEventListener('DOMContentLoaded', function () {
    initDiagnostics();
    initMenu();
    initAccordion();
    initModal();
    initCookies();
    initForm();
    initDummyButtons();
    initScrollSpy();

    const resetSlider = initSlider();
    initTabs(resetSlider);
});
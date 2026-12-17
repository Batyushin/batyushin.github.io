document.addEventListener("DOMContentLoaded", function() {

    // --- ЗАГРУЗЧИК КОМПОНЕНТОВ ---
    function loadComponent(id, file) {
        const element = document.getElementById(id);
        if (element) {
            fetch(file)
                .then(response => {
                    if (!response.ok) throw new Error(`Не удалось загрузить ${file}`);
                    return response.text();
                })
                .then(data => {
                    element.innerHTML = data;

                    // 1. Если это ШАПКА -> настраиваем кнопки
                    if (id === 'header-container') {
                        setupHeaderButtons();
                    }

                    // 2. Если это МЕНЮ -> запускаем анимацию дока + активная точка
                    if (id === 'dock-container') {
                        initDockAnimation();
                        markActiveDockItem();
                    }

                    // 2.5 Если это ФУТЕР -> обновляем год
                    if (id === 'footer-container') {
                        const yearEl = document.getElementById('year');
                        if (yearEl) yearEl.textContent = new Date().getFullYear();
                    }

                    // 3. Перезапускаем эффекты (наклон карточек и копирование)
                    if (window.reinitInteractions) window.reinitInteractions();
                    if (window.initLiquidTilt) window.initLiquidTilt();
                })
                .catch(err => console.error(err));
        }
    }

    // --- ЛОГИКА ШАПКИ (ГЛАВНАЯ vs ВНУТРЕННЯЯ) ---
    function setupHeaderButtons() {
        const path = window.location.pathname;
        // Проверяем, находимся ли мы на главной (index.html или просто /)
        const isHome = path.endsWith('index.html') || path.endsWith('/') || path.length < 2;

        const podcastBtn = document.getElementById('nav-podcast');
        const homeBtn = document.getElementById('nav-home');

        if (isHome) {
            // Мы на главной: показываем Подкасты, скрываем Дом
            if (podcastBtn) podcastBtn.style.display = 'flex';
            if (homeBtn) homeBtn.remove(); // Удаляем лишнее из DOM, чтобы не мешало сетке
        } else {
            // Мы на внутренней: показываем Дом, скрываем Подкасты
            if (homeBtn) homeBtn.style.display = 'flex';
            if (podcastBtn) podcastBtn.remove();
        }
    }

    // Загружаем компоненты
    loadComponent("dock-container", "components/menu.html");
    loadComponent("header-container", "components/header.html");
    loadComponent("footer-container", "components/footer.html");
});

// --- АКТИВНАЯ ТОЧКА В ДОКЕ (как в macOS) ---
function markActiveDockItem() {
    const path = window.location.pathname;
    const page = path.split('/').pop() || 'index.html';

    document.querySelectorAll('.dock-item').forEach(item => {
        const href = item.getAttribute('href');
        if (!href || href.startsWith('http')) return;

        const isHome = (page === '' || page === 'index.html') && href === 'index.html';
        const isMatch = href === page;

        if (isHome || isMatch) {
            item.classList.add('active');
            item.setAttribute('aria-current', 'page');
        }
    });
}

// --- АНИМАЦИЯ ДОКА (magnification как в macOS) ---
function initDockAnimation() {
    const dock = document.querySelector('.dock-menu');
    if (!dock) return;

    const items = Array.from(dock.querySelectorAll('.dock-item'));
    const maxScale = 1.7;
    const range = 110;
    const canHover = () => window.innerWidth > 768 && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let centers = null;
    let raf = 0;

    const reset = () => {
        cancelAnimationFrame(raf);
        items.forEach(item => item.style.setProperty('--scale', '1'));
    };

    const measure = () => {
        centers = items.map(item => {
            const r = item.getBoundingClientRect();
            return r.left + r.width / 2;
        });
    };

    dock.addEventListener('mouseenter', () => {
        if (!canHover()) return;
        reset();
        measure();
    });

    dock.addEventListener('mousemove', (e) => {
        if (!canHover()) return;
        if (!centers) measure();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
            items.forEach((item, i) => {
                const distance = Math.abs(e.clientX - centers[i]);
                let scale = 1;
                if (distance < range) {
                    const t = 1 - distance / range;
                    const smooth = t * t * (3 - 2 * t);
                    scale = 1 + (maxScale - 1) * smooth;
                }
                item.style.setProperty('--scale', scale.toFixed(3));
            });
        });
    });

    dock.addEventListener('mouseleave', () => { centers = null; reset(); });
    window.addEventListener('resize', () => { centers = null; reset(); });

    items.forEach(item => {
        item.addEventListener('click', () => {
            item.classList.remove('bouncing');
            void item.offsetWidth;
            item.classList.add('bouncing');
            setTimeout(() => item.classList.remove('bouncing'), 520);
        });
    });

    // Скрываем док при скролле на телефонах
    let lastScrollTop = 0;
    window.addEventListener('scroll', () => {
        if (window.innerWidth <= 768) {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            if (scrollTop < 0) return;
            if (scrollTop > lastScrollTop && scrollTop > 50) dock.classList.add('dock-hidden');
            else dock.classList.remove('dock-hidden');
            lastScrollTop = scrollTop;
        }
    });
    window.addEventListener('mousemove', (e) => {
        if (window.innerWidth > 768 && e.clientY > window.innerHeight - 15) dock.classList.remove('dock-hidden');
    });
}

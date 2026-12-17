/* ============================================================
   BATYUSHIN.RU — interactions
   ============================================================ */
(function () {
    'use strict';

    const isFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 1. LIQUID TILT ---------- */
    let tiltHandler = null;
    let tiltRAF = 0;

    function initLiquidTilt() {
        // Наклоняем ВСЕ «плашки»: карточки, секции, подкасты, бегущую строку и т.п.
        const cards = document.querySelectorAll('.liquid-tilt, .card, .card-project, .article-item, .shield-card, .github-profile, .panel-row, .panel-call-area, .marquee, .channel-item');
        if (!cards.length) return;
        if (reduceMotion() || !isFinePointer()) return;

        if (tiltHandler) document.removeEventListener('mousemove', tiltHandler);

        const MAX_TILT = 6.0; // один и тот же угол для всех плашек

        tiltHandler = function (e) {
            if (window.innerWidth < 900) return;
            // Наклон считаем от центра экрана — так все элементы наклоняются одинаково.
            const nx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
            const ny = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
            const rotY = nx * MAX_TILT;
            const rotX = ny * MAX_TILT;
            const transform = `perspective(1200px) rotateX(${-rotX}deg) rotateY(${rotY}deg)`;
            cancelAnimationFrame(tiltRAF);
            tiltRAF = requestAnimationFrame(() => {
                const wh = window.innerHeight;
                cards.forEach(card => {
                    const rect = card.getBoundingClientRect();
                    if (rect.top < wh && rect.bottom > 0) {
                        card.style.transform = transform;
                    }
                });
            });
        };
        document.addEventListener('mousemove', tiltHandler, { passive: true });
    }

    /* ---------- 2. COPY ---------- */
    function handleCopy(e) {
        e.preventDefault();
        e.stopPropagation();
        const btn = this;
        const phone = btn.getAttribute('data-phone');
        const textTarget = btn.querySelector('.sp-number');
        let iconTarget = btn.querySelector('.arrow-icon') || btn.querySelector('.copy-icon') || btn.querySelector('.icon-emoji') || btn;
        if (!textTarget && !iconTarget) iconTarget = btn;

        navigator.clipboard.writeText(phone).then(() => {
            if (textTarget) {
                const originalText = textTarget.innerText;
                textTarget.innerText = 'Скопировано!';
                textTarget.style.color = '#4eff7b';
                setTimeout(() => { textTarget.innerText = originalText; textTarget.style.color = ''; }, 2000);
            } else {
                const originalContent = iconTarget.innerHTML;
                iconTarget.innerHTML = '✅';
                setTimeout(() => { iconTarget.innerHTML = originalContent; }, 2000);
            }
        }).catch(err => console.error('Ошибка копирования:', err));
    }

    function attachCopyLogic() {
        document.querySelectorAll('.copy-trigger').forEach(btn => {
            if (btn._copyBound) return;
            btn.addEventListener('click', handleCopy);
            btn._copyBound = true;
        });
    }

    /* ---------- 3. NO-CLICK ---------- */
    function stopProp(e) { e.stopPropagation(); }
    function attachNoClick() {
        document.querySelectorAll('.no-click').forEach(el => {
            if (el._noClickBound) return;
            el.addEventListener('click', stopProp);
            el._noClickBound = true;
        });
    }

    /* ---------- 4. SPOTLIGHT ---------- */
    function initSpotlight() {
        if (window.innerWidth < 900 || !isFinePointer()) return;
        document.querySelectorAll('.card, .card-project, .article-item').forEach(card => {
            if (card._spotlightBound) return;
            card._spotlightBound = true;
            const spot = document.createElement('div');
            spot.className = 'card-spotlight';
            card.appendChild(spot);
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                spot.style.left = x + 'px';
                spot.style.top = y + 'px';
                card.style.setProperty('--mx', x + 'px');
                card.style.setProperty('--my', y + 'px');
            }, { passive: true });
        });
    }

    /* ---------- 5. CUSTOM CURSOR ---------- */
    function initCursor() {
        if (!isFinePointer()) return;
        document.documentElement.classList.add('custom-cursor');
        const dot = document.createElement('div');
        dot.className = 'cursor-dot';
        const ring = document.createElement('div');
        ring.className = 'cursor-ring';
        document.body.appendChild(dot);
        document.body.appendChild(ring);

        let x = window.innerWidth / 2, y = window.innerHeight / 2, rx = x, ry = y;

        window.addEventListener('mousemove', (e) => {
            x = e.clientX; y = e.clientY;
            dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        }, { passive: true });

        const loop = () => {
            rx += (x - rx) * 0.16;
            ry += (y - ry) * 0.16;
            ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);

        const interactive = 'a, button, .copy-trigger, .dock-item, input, textarea, [role="button"]';
        document.addEventListener('mouseover', (e) => {
            const t = e.target instanceof Element ? e.target : null;
            if (t && t.closest(interactive)) ring.classList.add('is-active');
        });
        document.addEventListener('mouseout', (e) => {
            const t = e.target instanceof Element ? e.target : null;
            if (t && t.closest(interactive)) ring.classList.remove('is-active');
        });
        document.documentElement.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
        document.documentElement.addEventListener('mouseenter', () => { dot.style.opacity = ''; ring.style.opacity = ''; });
    }

    /* ---------- 6. SCROLL PROGRESS ---------- */
    function initScrollProgress() {
        const bar = document.createElement('div');
        bar.className = 'scroll-progress';
        document.body.appendChild(bar);
        const update = () => {
            const h = document.documentElement;
            const max = h.scrollHeight - h.clientHeight;
            bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
        };
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    }

    /* ---------- 7. SCROLL REVEAL ---------- */
    let revealInited = false;

    function prepareReveal() {
        if (reduceMotion()) return;
        document.querySelectorAll('.card, .article-item, .card-project, .panel-row, .panel-row-split, .future-block, .shield-card').forEach(el => {
            if (!el.classList.contains('reveal')) el.classList.add('reveal');
        });
    }

    function startReveal() {
        if (revealInited) return;
        revealInited = true;
        const els = Array.from(document.querySelectorAll('.reveal'));
        if (!els.length) return;
        if (reduceMotion() || !('IntersectionObserver' in window)) {
            els.forEach(el => el.classList.remove('reveal'));
            return;
        }
        els.forEach((el, i) => { el._revealDelay = (i % 4) * 70; });
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    revealEl(entry.target);
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
        els.forEach(el => io.observe(el));
    }

    function revealEl(el) {
        el.style.transitionDelay = (el._revealDelay || 0) + 'ms';
        el.classList.add('is-visible');
        const done = () => {
            el.style.transitionDelay = '';
            el.classList.remove('reveal', 'is-visible');
        };
        el.addEventListener('transitionend', function h(e) {
            if (e.target === el && e.propertyName === 'opacity') { el.removeEventListener('transitionend', h); done(); }
        });
        setTimeout(done, 1200);
    }

    /* ---------- 8. COUNTERS ---------- */
    function initCounters() {
        const nums = document.querySelectorAll('.stat-num');
        if (!nums.length) return;
        const animate = (el) => {
            const target = parseInt(el.dataset.target, 10) || 0;
            const dur = 1600;
            const start = performance.now();
            const step = (now) => {
                const p = Math.min((now - start) / dur, 1);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = Math.round(target * eased);
                if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        };
        if (reduceMotion()) { nums.forEach(el => { el.textContent = el.dataset.target; }); return; }
        if (!('IntersectionObserver' in window)) { nums.forEach(animate); return; }
        const io = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
            });
        }, { threshold: 0.4 });
        nums.forEach(n => io.observe(n));
    }

    /* ---------- 9. PRELOADER ---------- */
    function scheduleReveal() {
        const p = document.getElementById('preloader');
        if (!p) { startReveal(); return; }
        const t0 = performance.now();
        let hidden = false;
        const hide = () => {
            if (hidden) return;
            hidden = true;
            const wait = Math.max(0, 1300 - (performance.now() - t0));
            setTimeout(() => {
                p.classList.add('hidden');
                setTimeout(() => { p.remove(); startReveal(); }, 750);
            }, wait);
        };
        window.addEventListener('load', hide);
        setTimeout(hide, 3200);
    }

    /* ---------- 10. PODCAST PAGER ---------- */
    function initPodcastPager() {
        const pages = Array.from(document.querySelectorAll('.podcast-page'));
        const pagers = Array.from(document.querySelectorAll('.podcast-pager'));
        if (!pages.length || !pagers.length) return;

        const total = pages.length;
        let current = 1;
        const hashMatch = window.location.hash.match(/^#page-(\d+)$/);
        if (hashMatch) {
            const n = parseInt(hashMatch[1], 10);
            if (n >= 1 && n <= total) current = n;
        }

        function render() {
            pages.forEach(p => { p.hidden = Number(p.dataset.page) !== current; });
            pagers.forEach(pager => {
                const status = pager.querySelector('.pager-status');
                if (status) status.textContent = `Страница ${current} из ${total}`;
                pager.querySelectorAll('.pager-btn').forEach(btn => {
                    const dir = Number(btn.dataset.pageDir);
                    btn.disabled = (dir < 0 && current === 1) || (dir > 0 && current === total);
                });
            });
            if (current === 1) {
                if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
            } else if (window.location.hash !== `#page-${current}`) {
                history.replaceState(null, '', `#page-${current}`);
            }
        }

        function go(n) {
            const next = Math.min(Math.max(n, 1), total);
            if (next === current) return;
            current = next;
            render();
            const holder = document.querySelector('.podcast-pages');
            if (holder) {
                const top = holder.getBoundingClientRect().top + window.scrollY - 20;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        }

        pagers.forEach(pager => {
            pager.querySelectorAll('.pager-btn').forEach(btn => {
                btn.addEventListener('click', () => go(current + Number(btn.dataset.pageDir)));
            });
        });

        render();
    }

    /* ---------- BOOT ---------- */
    function boot() {
        initLiquidTilt();
        initSpotlight();
        attachCopyLogic();
        attachNoClick();
        initCursor();
        initScrollProgress();
        initCounters();
        initPodcastPager();
        prepareReveal();
        scheduleReveal();
    }

    window.initLiquidTilt = initLiquidTilt;
    window.prepareReveal = prepareReveal;
    window.reinitInteractions = function () {
        attachCopyLogic();
        attachNoClick();
        initSpotlight();
        initLiquidTilt();
        prepareReveal();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();

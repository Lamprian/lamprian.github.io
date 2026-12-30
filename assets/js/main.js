(() => {
    'use strict';

    // Συγχρονισμός του μενού με το πλάτος της οθόνης και το πληκτρολόγιο.
    function setupMenu() {
        const header = document.querySelector('#header');
        const button = header?.querySelector('.menu-toggle');
        if (!button) return;
        const mobile = matchMedia('(max-width: 1060px)');

        function toggle(open) {
            button.setAttribute('aria-expanded', String(open));
            header.classList.toggle('expanded', open);
        }

        function reset() {
            toggle(false);
            button.hidden = !mobile.matches;
        }

        reset();
        header.classList.add('ready');
        mobile.addEventListener('change', reset);
        button.addEventListener('click', () => toggle(!header.classList.contains('expanded')));
        document.addEventListener('click', event => {
            if (!header.contains(event.target) || event.target.closest('a')) toggle(false);
        });
        document.addEventListener('focusin', event => {
            if (!header.contains(event.target)) toggle(false);
        });
        header.addEventListener('keydown', event => {
            if (event.key === 'Escape' && header.classList.contains('expanded')) {
                toggle(false);
                button.focus();
            }
        });
    }

    // Επισήμανση της τρέχουσας ενότητας και διατήρησή της σε αλλαγή γλώσσας.
    function setupNavigation() {
        const header = document.querySelector('#header');
        const sections = [...document.querySelectorAll('main section')];
        const links = [...header.querySelectorAll('nav a')];
        const languages = [...header.querySelectorAll('.languages a')];
        let current;
        let pending = false;

        function update() {
            pending = false;
            header.classList.toggle('scrolled', window.scrollY > 24);
            const marker = window.innerHeight * 0.4;
            const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
            const active = bottom ? sections.at(-1) :
                sections.filter(section => section.getBoundingClientRect().top <= marker).pop() || sections[0];

            if (active === current) return;
            current = active;
            const hash = '#' + active.id;
            for (const link of links) {
                if (link.hash === hash) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            }
            for (const link of languages) link.hash = hash;
        }

        function scheduleUpdate() {
            if (pending) return;
            pending = true;
            requestAnimationFrame(update);
        }

        update();
        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate);
        window.addEventListener('pageshow', scheduleUpdate);
        window.addEventListener('load', scheduleUpdate);
    }

    // Τα πλαίσια επανεμφανίζονται όταν ο επισκέπτης επιστρέφει στην ενότητα.
    function setupTransitions() {
        if (!('IntersectionObserver' in window)) return;
        const motion = matchMedia('(prefers-reduced-motion: no-preference)');
        const sections = document.querySelectorAll('main section');
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                entry.target.classList.toggle('inactive', motion.matches && !entry.isIntersecting);
            }
        }, { rootMargin: '-72px 0px -6% 0px' });

        function update() {
            observer.disconnect();
            for (const section of sections) {
                section.classList.remove('inactive');
                if (motion.matches) observer.observe(section);
            }
        }
        motion.addEventListener('change', update);
        update();
    }

    setupMenu();
    setupTransitions();
    setupNavigation();
})();

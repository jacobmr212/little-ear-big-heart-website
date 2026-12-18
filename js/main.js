// ================================
// LITTLE EAR, BIG HEART - Main JS
// ================================

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {

    // ================================
    // LANGUAGE SWITCHER
    // ================================
    const languageToggle = document.getElementById('languageToggle');
    const languageDropdown = document.getElementById('languageDropdown');
    const currentLang = document.getElementById('currentLang');

    if (languageToggle && languageDropdown) {
        languageToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            languageDropdown.classList.toggle('show');
        });
        document.addEventListener('click', function() {
            languageDropdown.classList.remove('show');
        });
        languageDropdown.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                languageDropdown.classList.remove('show');
                setLanguage(this.dataset.lang);
            });
        });
    }
    initLanguage();

    // ================================
    // MOBILE MENU TOGGLE
    // ================================
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');

            // Animate hamburger to X
            const spans = mobileMenuToggle.querySelectorAll('span');
            if (navMenu.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translateY(8px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translateY(-8px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }

    // Close mobile menu when clicking on a link
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                navMenu.classList.remove('active');
                const spans = mobileMenuToggle.querySelectorAll('span');
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    });

    // ================================
    // SMOOTH SCROLLING
    // ================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');

            // Don't prevent default for just '#'
            if (href === '#') return;

            e.preventDefault();
            const target = document.querySelector(href);

            if (target) {
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = target.offsetTop - navbarHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ================================
    // NAVBAR SCROLL EFFECT
    // ================================
    const navbar = document.querySelector('.navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;

        // Add shadow when scrolled
        if (currentScroll > 50) {
            navbar.style.boxShadow = '0 4px 16px rgba(46, 92, 138, 0.12)';
        } else {
            navbar.style.boxShadow = '0 2px 8px rgba(46, 92, 138, 0.08)';
        }

        lastScroll = currentScroll;
    });

    // ================================
    // EMAIL NOTIFICATION FORM
    // ================================
    const notifyForm = document.getElementById('notifyForm');
    const formSuccess = document.getElementById('formSuccess');

    if (notifyForm) {
        notifyForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const emailInput = document.getElementById('email');
            const email = emailInput.value;

            // Basic email validation
            if (!isValidEmail(email)) {
                showFormError('Please enter a valid email address');
                return;
            }

            // Submit to Formspree
            const formData = new FormData(notifyForm);

            fetch('https://formspree.io/f/mpqwegww', {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    // Hide form, show success
                    notifyForm.style.display = 'none';
                    formSuccess.classList.add('show');

                    // Store in localStorage to remember
                    localStorage.setItem('emailSubmitted', 'true');
                } else {
                    return response.json().then(data => {
                        if (data.errors) {
                            showFormError(data.errors.map(error => error.message).join(', '));
                        } else {
                            showFormError('Something went wrong. Please try again.');
                        }
                    });
                }
            })
            .catch((error) => {
                showFormError('Something went wrong. Please try again.');
            });
        });
    }

    // ================================
    // CONTACT FORM
    // ================================
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const status = document.getElementById('contactStatus');
        const tr = (k, d) => { const t = window.LEBH_I18N && window.LEBH_I18N[document.documentElement.lang || 'en']; return (t && t[k]) || d; };
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const btn = contactForm.querySelector('button[type=submit]');
            btn.disabled = true;
            fetch(contactForm.action, { method: 'POST', body: new FormData(contactForm), headers: { 'Accept': 'application/json' } })
                .then(r => {
                    if (!r.ok) throw new Error('bad');
                    contactForm.querySelectorAll('input, select, textarea, button').forEach(el => { el.disabled = true; });
                    status.textContent = tr('ct_ok', "Thank you. We'll get back to you soon.");
                    status.className = 'contact-status ok';
                })
                .catch(() => {
                    btn.disabled = false;
                    status.textContent = tr('ct_err', 'Something went wrong. Please try again.');
                    status.className = 'contact-status err';
                });
        });
    }

    // Check if user already submitted email
    if (localStorage.getItem('emailSubmitted') === 'true') {
        if (notifyForm) notifyForm.style.display = 'none';
        if (formSuccess) formSuccess.classList.add('show');
    }

    // ================================
    // FORM HELPER FUNCTIONS
    // ================================
    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function showFormError(message) {
        const emailInput = document.getElementById('email');
        emailInput.style.border = '2px solid #ED8936';

        // Create or update error message
        let errorMsg = document.querySelector('.form-error');
        if (!errorMsg) {
            errorMsg = document.createElement('p');
            errorMsg.className = 'form-error';
            errorMsg.style.color = '#ED8936';
            errorMsg.style.marginTop = '0.5rem';
            errorMsg.style.fontSize = '0.9rem';
            notifyForm.appendChild(errorMsg);
        }
        errorMsg.textContent = message;

        // Remove error styling on input
        emailInput.addEventListener('input', function() {
            emailInput.style.border = 'none';
            if (errorMsg) errorMsg.remove();
        }, { once: true });
    }

    // ================================
    // SCROLL ANIMATIONS
    // ================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animateElements = document.querySelectorAll(
        '.mission-card, .act, .resource-card, .edition, .info-card'
    );

    animateElements.forEach(el => {
        observer.observe(el);
    });

    // ================================
    // PARALLAX EFFECT ON HERO
    // ================================
    const heroVisual = document.querySelector('.hero-visual');

    if (heroVisual) {
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const rate = scrolled * 0.3;

            if (scrolled < window.innerHeight) {
                heroVisual.style.transform = `translateY(${rate}px)`;
            }
        });
    }

    // ================================
    // FLOATING HEARTS ANIMATION
    // ================================
    const floatingHearts = document.querySelectorAll('.floating-heart');

    floatingHearts.forEach((heart, index) => {
        // Random movement
        setInterval(() => {
            const randomX = Math.random() * 20 - 10;
            const randomY = Math.random() * 20 - 10;

            heart.style.transition = 'transform 3s ease-in-out';
            heart.style.transform = `translate(${randomX}px, ${randomY}px)`;
        }, 3000 + (index * 1000));
    });

    // ================================
    // RESOURCE LINKS - Track Clicks
    // ================================
    const resourceLinks = document.querySelectorAll('.resource-link');

    resourceLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const resourceType = this.parentElement.querySelector('h3').textContent;
            console.log('Resource clicked:', resourceType);

            // Here you would typically track this with analytics
            // For now, show alert that resources are coming soon
            alert('Resources coming soon! We\'re working on compiling the best Microtia resources for you.');
        });
    });

    // ================================
    // KEYBOARD ACCESSIBILITY
    // ================================
    // Ensure proper focus management
    document.addEventListener('keydown', function(e) {
        // Escape key closes mobile menu
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            const spans = mobileMenuToggle.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });

    // ================================
    // CONSOLE MESSAGE
    // ================================
    console.log('%cLittle Ear, Big Heart', 'font-size: 20px; font-weight: bold; color: #4A90E2;');
    console.log('%cA story about being different, being brave, and being perfectly you.', 'font-size: 14px; color: #7B68EE;');
    console.log('%cDifferent is awesome.', 'font-size: 12px; color: #50C9C3;');

});

// ================================
// UTILITY FUNCTIONS
// ================================

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Check if element is in viewport
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// ================================
// LANGUAGE
// Pages with window.LEBH_I18N use our own translations.
// Other pages fall back to Google Translate.
// ================================
const LANGS = ['en', 'es', 'fr'];

// Each language has its own address: / (English), /es/ and /fr/.
function pageLanguage() {
    const m = window.location.pathname.match(/^\/(es|fr)(\/|$)/);
    return m ? m[1] : 'en';
}

function assetBase() {
    return pageLanguage() === 'en' ? '' : '../';
}

function languageUrl(lang) {
    const rest = window.location.pathname.replace(/^\/(es|fr)(\/|$)/, '/').replace(/^\//, '');
    return (lang === 'en' ? '/' : '/' + lang + '/') + rest + window.location.hash;
}

function savedLanguage() {
    let lang = null;
    try { lang = localStorage.getItem('preferredLanguage'); } catch (e) {}
    return LANGS.includes(lang) ? lang : null;
}

function setGoogCookie(lang) {
    const host = window.location.hostname;
    const exp = 'expires=Thu, 01 Jan 1970 00:00:00 UTC; ';
    if (lang === 'en') {
        document.cookie = 'googtrans=; ' + exp + 'path=/;';
        document.cookie = 'googtrans=; ' + exp + 'path=/; domain=.' + host;
    } else {
        document.cookie = 'googtrans=/en/' + lang + '; path=/;';
        document.cookie = 'googtrans=/en/' + lang + '; path=/; domain=.' + host;
    }
}

function applyOwnTranslation(lang) {
    const t = window.LEBH_I18N[lang] || window.LEBH_I18N.en;
    const base = assetBase();
    document.documentElement.lang = lang;
    document.title = t[document.body.dataset.titleKey || 'title'] || t.title;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const v = t[el.dataset.i18n];
        if (v !== undefined && el.innerHTML !== v) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t[el.dataset.i18nPh]; });
    document.querySelectorAll('[data-cover]').forEach(el => { el.src = base + t.cover; el.alt = t.alt_cover; });
    document.querySelectorAll('[data-i18n-href]').forEach(el => { const v = t[el.dataset.i18nHref]; if (v) { el.href = v; if (v.startsWith('#')) { el.removeAttribute('target'); } else { el.target = '_blank'; } } });
    document.querySelectorAll('[data-guide]').forEach(el => { el.href = base + t.guide; });
}

function initLanguage() {
    const here = pageLanguage();
    // On the English pages, send returning or Spanish/French-browser visitors to their language once.
    if (here === 'en') {
        let want = savedLanguage();
        if (!want) {
            const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
            if (nav === 'es' || nav === 'fr') {
                want = nav;
                try { localStorage.setItem('preferredLanguage', nav); } catch (e) {}
            }
        }
        if (want && want !== 'en') { window.location.replace(languageUrl(want)); return; }
    }
    const label = document.getElementById('currentLang');
    if (label) label.textContent = here.toUpperCase();
    setGoogCookie('en');
    if (window.LEBH_I18N) applyOwnTranslation(here);
}

function setLanguage(lang) {
    if (!LANGS.includes(lang)) lang = 'en';
    try { localStorage.setItem('preferredLanguage', lang); } catch (e) {}
    if (lang === pageLanguage()) return;
    window.location.href = languageUrl(lang);
}

let googleTranslateLoaded = false;
function loadGoogleTranslate() {
    if (googleTranslateLoaded) return;
    googleTranslateLoaded = true;
    if (!document.getElementById('google_translate_element')) {
        const div = document.createElement('div');
        div.id = 'google_translate_element';
        div.style.display = 'none';
        document.body.appendChild(div);
    }
    window.googleTranslateElementInit = function() {
        new window.google.translate.TranslateElement({
            pageLanguage: 'en',
            includedLanguages: 'es,fr',
            autoDisplay: false
        }, 'google_translate_element');
    };
    const script = document.createElement('script');
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.head.appendChild(script);
}

// Copy and print helpers for the resource pages
document.addEventListener('click', function(e) {
    const c = e.target.closest('[data-copy]');
    if (c) {
        const el = document.querySelector(c.dataset.copy);
        const txt = el ? el.innerText : '';
        const done = () => { const t = window.LEBH_I18N && window.LEBH_I18N[document.documentElement.lang || 'en']; const old = c.innerHTML; c.innerHTML = (t && t.copied) || 'Copied!'; setTimeout(() => { c.innerHTML = old; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(done).catch(() => {}); }
        else { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (err) {} ta.remove(); }
        return;
    }
    const p = e.target.closest('[data-print]');
    if (p) {
        const sec = document.querySelector(p.dataset.print);
        if (!sec) return;
        const clone = sec.cloneNode(true);
        clone.querySelectorAll('button').forEach(b => b.remove());
        clone.querySelectorAll('li').forEach(li => { const line = document.createElement('div'); line.style.cssText = 'border-bottom:1px solid #999;height:1.6em;margin:.3em 0 .6em'; li.appendChild(line); });
        const w = window.open('', '_blank');
        if (!w) { window.print(); return; }
        w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + document.title + '</title><style>body{font-family:Georgia,serif;padding:32px;color:#222}h2{font-family:sans-serif}li{margin:.4em 0}</style></head><body>' + clone.innerHTML + '<p style="margin-top:2em;font-size:12px;color:#666">littleearbigheart.com</p></body></html>');
        w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
    }
});

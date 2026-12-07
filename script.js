/**
 * Mohammed Rayees C - Blue (#2a0ced), Yellow (#caf702), Black (#000000)
 * Three.js 3D Scroll Scene, Scroll-Wave Card Tilt, Parallax, Skill Filters & EmailJS
 */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ==========================================
       1. Three.js 3D WebGL Scroll Fly-Through
    ========================================== */
    function initThreeScene() {
        const canvas = document.getElementById('three-bg-canvas');
        if (!canvas || typeof window.THREE === 'undefined' || prefersReducedMotion) return;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        } catch (err) {
            return;
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 120);
        camera.position.z = 14;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);

        const particleCount = 460;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const blueColor = new THREE.Color(0x2a0ced);
        const brightBlueColor = new THREE.Color(0x6c59ff);
        const yellowColor = new THREE.Color(0xcaf702);

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 40;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 34;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 26;

            const c = i % 3 === 0 ? yellowColor : (i % 2 === 0 ? blueColor : brightBlueColor);
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
        }

        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const particleMat = new THREE.PointsMaterial({
            size: 0.13,
            vertexColors: true,
            transparent: true,
            opacity: 0.85
        });
        const particles = new THREE.Points(particleGeo, particleMat);
        scene.add(particles);

        const icoGeo = new THREE.IcosahedronGeometry(3.3, 1);
        const icoMat = new THREE.MeshBasicMaterial({
            color: 0x2a0ced,
            wireframe: true,
            transparent: true,
            opacity: 0.34
        });
        const icosahedron = new THREE.Mesh(icoGeo, icoMat);
        icosahedron.position.set(6.4, 1.4, -2);
        scene.add(icosahedron);

        const torusGeo = new THREE.TorusGeometry(2.4, 0.42, 12, 36);
        const torusMat = new THREE.MeshBasicMaterial({
            color: 0xcaf702,
            wireframe: true,
            transparent: true,
            opacity: 0.2
        });
        const torus = new THREE.Mesh(torusGeo, torusMat);
        torus.position.set(-6.5, -2.0, -3.5);
        scene.add(torus);

        let targetMouseX = 0;
        let targetMouseY = 0;

        window.addEventListener('pointermove', e => {
            targetMouseX = (e.clientX / window.innerWidth - 0.5) * 1.4;
            targetMouseY = (e.clientY / window.innerHeight - 0.5) * 1.0;
        }, { passive: true });

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        let animTime = 0;
        function animateThree() {
            animTime += 0.004;
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const scrollRatio = window.scrollY / maxScroll;
            const scrollAngle = window.scrollY * 0.0016;

            particles.rotation.y = animTime * 0.22 + scrollAngle * 0.65;
            particles.rotation.x = scrollAngle * 0.3;

            icosahedron.rotation.x = animTime * 0.5 + scrollAngle * 1.3;
            icosahedron.rotation.y = animTime * 0.72 + scrollAngle * 1.0;
            icosahedron.position.y = 1.4 - scrollRatio * 2.8;

            torus.rotation.x = -animTime * 0.55 + scrollAngle * 1.15;
            torus.rotation.y = animTime * 0.42 - scrollAngle * 0.85;
            torus.position.y = -2.0 + scrollRatio * 2.6;

            const targetZ = 14 - scrollRatio * 4.5;
            camera.position.z += (targetZ - camera.position.z) * 0.06;
            camera.position.x += (targetMouseX - camera.position.x) * 0.05;
            camera.position.y += (-targetMouseY - camera.position.y) * 0.05;
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
            window.requestAnimationFrame(animateThree);
        }

        animateThree();
    }

    initThreeScene();

    /* ==========================================
       1B. Interactive Variable & Kinetic Font Engine
    ========================================== */
    function initInteractiveFonts() {
        const fontModes = [
            { id: 'hand', label: 'Hand' },
            { id: 'script', label: 'Script' },
            { id: 'cyber', label: 'Cyber' },
            { id: 'mono', label: 'Mono' }
        ];
        const fontToggleBtn = document.getElementById('font-toggle-btn');
        const fontModeLabel = document.getElementById('font-mode-label');
        let currentFontIndex = 0;

        function applyFontMode(index) {
            const mode = fontModes[index % fontModes.length];
            document.documentElement.setAttribute('data-font', mode.id);
            if (fontModeLabel) {
                fontModeLabel.textContent = mode.label;
            }
            try {
                localStorage.setItem('rayees_font_mode', mode.id);
            } catch (err) {
                // Ignore storage errors in restricted environments
            }
        }

        try {
            const savedMode = localStorage.getItem('rayees_font_mode');
            const foundIdx = fontModes.findIndex(m => m.id === savedMode);
            if (foundIdx >= 0) {
                currentFontIndex = foundIdx;
            }
        } catch (err) {
            // Ignore storage errors
        }
        applyFontMode(currentFontIndex);

        if (fontToggleBtn) {
            fontToggleBtn.addEventListener('click', () => {
                currentFontIndex = (currentFontIndex + 1) % fontModes.length;
                applyFontMode(currentFontIndex);
            });
        }

        // Split headings into kinetic interactive characters while preserving child spans
        const kineticHeadings = document.querySelectorAll('.name, .section-title');
        const isFine = window.matchMedia('(pointer: fine)').matches;

        function splitTextNodeIntoChars(node) {
            const text = node.nodeValue;
            if (!text || !text.trim()) return null;
            const frag = document.createDocumentFragment();
            const parts = text.split(/( +)/);
            parts.forEach(part => {
                if (!part) return;
                if (/^ +$/.test(part)) {
                    const space = document.createElement('span');
                    space.className = 'k-space';
                    space.setAttribute('aria-hidden', 'true');
                    space.innerHTML = '&nbsp;';
                    frag.appendChild(space);
                } else {
                    const wordSpan = document.createElement('span');
                    wordSpan.className = 'k-word';
                    wordSpan.setAttribute('aria-hidden', 'true');
                    for (const ch of part) {
                        const span = document.createElement('span');
                        span.className = 'k-char';
                        span.setAttribute('aria-hidden', 'true');
                        span.textContent = ch;
                        wordSpan.appendChild(span);
                    }
                    frag.appendChild(wordSpan);
                }
            });
            return frag;
        }

        kineticHeadings.forEach(heading => {
            const plainText = heading.textContent.replace(/\s+/g, ' ').trim();
            heading.setAttribute('aria-label', plainText);
            heading.classList.add('kinetic-heading');

            const children = Array.from(heading.childNodes);
            children.forEach(child => {
                if (child.nodeType === Node.TEXT_NODE) {
                    const frag = splitTextNodeIntoChars(child);
                    if (frag) heading.replaceChild(frag, child);
                } else if (child.nodeType === Node.ELEMENT_NODE) {
                    const subChildren = Array.from(child.childNodes);
                    subChildren.forEach(sub => {
                        if (sub.nodeType === Node.TEXT_NODE) {
                            const frag = splitTextNodeIntoChars(sub);
                            if (frag) child.replaceChild(frag, sub);
                        }
                    });
                }
            });

            if (isFine && !prefersReducedMotion) {
                const chars = heading.querySelectorAll('.k-char');

                heading.addEventListener('mousemove', e => {
                    const mx = e.clientX;
                    const my = e.clientY;
                    const radius = 135;

                    chars.forEach(char => {
                        const rect = char.getBoundingClientRect();
                        const cx = rect.left + rect.width / 2;
                        const cy = rect.top + rect.height / 2;
                        const dist = Math.hypot(mx - cx, my - cy);

                        if (dist < radius) {
                            const intensity = 1 - dist / radius;
                            const weight = Math.round(550 + intensity * 250);
                            const lift = -(intensity * 8).toFixed(1);
                            const scale = (1 + intensity * 0.16).toFixed(3);
                            char.style.fontWeight = String(weight);
                            char.style.transform = `translateY(${lift}px) scale(${scale})`;
                            if (!char.closest('.highlight-gradient')) {
                                char.style.textShadow = `0 0 ${Math.round(intensity * 14)}px rgba(202, 247, 2, 0.65)`;
                            }
                        } else {
                            char.style.fontWeight = '';
                            char.style.transform = '';
                            char.style.textShadow = '';
                        }
                    });
                });

                heading.addEventListener('mouseleave', () => {
                    chars.forEach(char => {
                        char.style.fontWeight = '';
                        char.style.transform = '';
                        char.style.textShadow = '';
                    });
                });
            }
        });
    }

    initInteractiveFonts();

    /* ==========================================
       2. Mobile Navigation & Active Links
    ========================================== */
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    const navItems = document.querySelectorAll('.nav-links a');
    const navbar = document.getElementById('navbar');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            hamburger.classList.toggle('toggle');
            hamburger.setAttribute('aria-expanded', String(isOpen));
        });

        navItems.forEach(item => {
            item.addEventListener('click', () => {
                if (navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    hamburger.classList.remove('toggle');
                    hamburger.setAttribute('aria-expanded', 'false');
                }
            });
        });
    }

    /* ==========================================
       3. Typewriter Effect (Job Roles)
    ========================================== */
    const roles = [
        'Python Fullstack Developer.',
        'Data Analyst.',
        'Freelance Web Developer.'
    ];
    const typeElement = document.querySelector('.typewriter');
    let roleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    function runTypewriter() {
        if (!typeElement) return;
        const currentRole = roles[roleIdx];

        if (prefersReducedMotion) {
            typeElement.textContent = roles[0];
            return;
        }

        if (isDeleting) {
            charIdx--;
            typeElement.textContent = currentRole.substring(0, charIdx);
        } else {
            charIdx++;
            typeElement.textContent = currentRole.substring(0, charIdx);
        }

        let delay = isDeleting ? 45 : 95;

        if (!isDeleting && charIdx === currentRole.length) {
            isDeleting = true;
            delay = 1600;
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            delay = 420;
        }

        setTimeout(runTypewriter, delay);
    }

    setTimeout(runTypewriter, 500);

    /* ==========================================
       4. Safe Scroll Reveal Choreography
    ========================================== */
    const revealElements = document.querySelectorAll('.reveal-item');

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        revealElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top >= window.innerHeight * 0.95) {
                el.classList.add('will-animate');
            }
        });

        const revealObserver = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.04, rootMargin: '0px 0px -10px 0px' }
        );

        document.querySelectorAll('.reveal-item.will-animate').forEach(el => {
            revealObserver.observe(el);
        });
    }

    /* ==========================================
       5. Scroll Progress, Parallax, Scroll-Wave Tilt & Timeline
    ========================================== */
    const progressBar = document.getElementById('scroll-progress-bar');
    const heroStage = document.getElementById('hero-parallax-stage');
    const scrollTiltCards = document.querySelectorAll('[data-scroll-tilt]');
    const timelineWrapper = document.querySelector('.timeline-wrapper');
    const timelineFill = document.getElementById('timeline-rail-fill');
    const timelineNodes = document.querySelectorAll('.timeline-node');
    const sections = document.querySelectorAll('section[id], header[id]');

    let scrollTicking = false;

    function updateOnScroll() {
        const scrollY = window.scrollY;
        const winH = window.innerHeight;
        const docHeight = document.documentElement.scrollHeight - winH;
        const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 40);
        }

        if (heroStage && !prefersReducedMotion) {
            const heroShift = Math.min(70, scrollY * 0.14);
            heroStage.style.transform = `translate3d(0, ${heroShift.toFixed(1)}px, 0)`;
        }

        if (!prefersReducedMotion) {
            const viewCenter = winH / 2;
            scrollTiltCards.forEach(card => {
                if (card.matches(':hover')) return;
                const rect = card.getBoundingClientRect();
                if (rect.bottom > 0 && rect.top < winH) {
                    const cardCenter = rect.top + rect.height / 2;
                    const normalized = Math.max(-1, Math.min(1, (cardCenter - viewCenter) / viewCenter));
                    const scrollTilt = (-normalized * 3.5).toFixed(2);
                    card.style.setProperty('--srx', `${scrollTilt}deg`);
                } else {
                    card.style.setProperty('--srx', '0deg');
                }
            });
        }

        if (timelineWrapper && timelineFill) {
            const rect = timelineWrapper.getBoundingClientRect();
            const viewportFocus = winH * 0.68;
            const filledPx = viewportFocus - rect.top;
            const pct = Math.min(100, Math.max(0, (filledPx / rect.height) * 100));
            timelineFill.style.height = `${pct}%`;

            timelineNodes.forEach(node => {
                const nodeRect = node.getBoundingClientRect();
                node.classList.toggle('node-active', nodeRect.top < viewportFocus);
            });
        }

        document.querySelectorAll('.reveal-item.will-animate:not(.in-view)').forEach(el => {
            if (el.getBoundingClientRect().top < winH * 0.96) {
                el.classList.add('in-view');
            }
        });

        let currentId = 'home';
        sections.forEach(sec => {
            const top = sec.offsetTop - 160;
            if (scrollY >= top) {
                currentId = sec.getAttribute('id') || 'home';
            }
        });

        navItems.forEach(link => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                link.classList.toggle('active-link', href === `#${currentId}`);
            }
        });

        scrollTicking = false;
    }

    window.addEventListener(
        'scroll',
        () => {
            if (!scrollTicking) {
                window.requestAnimationFrame(updateOnScroll);
                scrollTicking = true;
            }
        },
        { passive: true }
    );
    updateOnScroll();

    /* ==========================================
       6. Interactive 3D Card Mouse Tilt & Glare
    ========================================== */
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    if (isFinePointer && !prefersReducedMotion) {
        const cards3d = document.querySelectorAll('.card-3d');

        cards3d.forEach(card => {
            const intensity = parseFloat(card.dataset.tiltIntensity || '8');

            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateY = ((x - centerX) / centerX) * intensity;
                const rotateX = -((y - centerY) / centerY) * intensity;

                card.style.setProperty('--srx', '0deg');
                card.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`);
                card.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`);
                card.style.setProperty('--ty', '-4px');
                card.style.setProperty('--mx', `${((x / rect.width) * 100).toFixed(1)}%`);
                card.style.setProperty('--my', `${((y / rect.height) * 100).toFixed(1)}%`);
            });

            card.addEventListener('mouseleave', () => {
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
                card.style.setProperty('--ty', '0px');
            });
        });
    }

    /* ==========================================
       7. Skill & Tool Category Filtering
    ========================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const skillCards = document.querySelectorAll('#skills-grid .skill-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;

            filterButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            skillCards.forEach(card => {
                const categories = (card.dataset.category || '').split(' ');
                const matches = filter === 'all' || categories.includes(filter);
                card.classList.toggle('is-filtered-out', !matches);
                if (matches) {
                    card.classList.add('in-view');
                }
            });
        });
    });

    /* ==========================================
       8. EmailJS Integration for Contact Form
    ========================================== */
    if (window.emailjs) {
        emailjs.init('N2DM8Vjjv_v12i8_w');
    }

    const contactForm = document.getElementById('contact-form');
    const formMessage = document.getElementById('form-message');
    const submitBtn = document.getElementById('submit-button');
    const btnText = document.getElementById('button-text');
    const btnLoader = document.getElementById('button-loader');

    if (contactForm) {
        contactForm.addEventListener('submit', e => {
            e.preventDefault();

            if (!window.emailjs) {
                showMessage('Email service could not load. Please check your internet connection and try again.', 'error-msg');
                return;
            }

            btnText.classList.add('hidden');
            btnLoader.classList.remove('hidden');
            submitBtn.disabled = true;

            const templateParams = {
                from_name: document.getElementById('name').value.trim(),
                reply_to: document.getElementById('email').value.trim(),
                message: document.getElementById('message').value.trim()
            };

            emailjs.send('service_7xldaj9', 'template_81g990p', templateParams)
                .then(() => {
                    showMessage('Message sent successfully! I will get back to you soon.', 'success-msg');
                    contactForm.reset();
                    resetButton();
                })
                .catch(error => {
                    showMessage('Failed to send message. Please try again later.', 'error-msg');
                    console.error('EmailJS Error:', error);
                    resetButton();
                });
        });
    }

    function showMessage(msg, typeClass) {
        if (!formMessage) return;
        formMessage.textContent = msg;
        formMessage.className = typeClass;
        setTimeout(() => {
            formMessage.classList.add('hidden');
        }, 6000);
    }

    function resetButton() {
        if (btnText) btnText.classList.remove('hidden');
        if (btnLoader) btnLoader.classList.add('hidden');
        if (submitBtn) submitBtn.disabled = false;
    }
});

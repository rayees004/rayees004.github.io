/**
 * Mohammed Rayees C - Three.js + 3D Scroll-Animated Portfolio
 * WebGL 3D Scene, Scroll Choreography, 3D Card Tilt, Skill Filters & EmailJS
 */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ==========================================
       1. Three.js 3D WebGL Scroll Background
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
        const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
        camera.position.z = 14;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);

        const particleCount = 420;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const blueColor = new THREE.Color(0x00a8ff);
        const yellowColor = new THREE.Color(0xfacc15);

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 38;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 32;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 22;

            const c = i % 3 === 0 ? yellowColor : blueColor;
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
        }

        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const particleMat = new THREE.PointsMaterial({
            size: 0.11,
            vertexColors: true,
            transparent: true,
            opacity: 0.72
        });
        const particles = new THREE.Points(particleGeo, particleMat);
        scene.add(particles);

        const icoGeo = new THREE.IcosahedronGeometry(3.2, 1);
        const icoMat = new THREE.MeshBasicMaterial({
            color: 0x00a8ff,
            wireframe: true,
            transparent: true,
            opacity: 0.15
        });
        const icosahedron = new THREE.Mesh(icoGeo, icoMat);
        icosahedron.position.set(6.2, 1.5, -2);
        scene.add(icosahedron);

        const torusGeo = new THREE.TorusGeometry(2.4, 0.42, 12, 36);
        const torusMat = new THREE.MeshBasicMaterial({
            color: 0xfacc15,
            wireframe: true,
            transparent: true,
            opacity: 0.13
        });
        const torus = new THREE.Mesh(torusGeo, torusMat);
        torus.position.set(-6.5, -2.2, -3.5);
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
            const scrollFactor = window.scrollY * 0.0014;

            particles.rotation.y = animTime * 0.25 + scrollFactor * 0.6;
            particles.rotation.x = scrollFactor * 0.25;

            icosahedron.rotation.x = animTime * 0.55 + scrollFactor * 1.2;
            icosahedron.rotation.y = animTime * 0.75 + scrollFactor * 0.9;

            torus.rotation.x = -animTime * 0.6 + scrollFactor * 1.1;
            torus.rotation.y = animTime * 0.45 - scrollFactor * 0.8;

            camera.position.x += (targetMouseX - camera.position.x) * 0.04;
            camera.position.y += (-targetMouseY - camera.position.y) * 0.04;
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
            window.requestAnimationFrame(animateThree);
        }

        animateThree();
    }

    initThreeScene();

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
       4. Safe Scroll Reveal (Never Stuck Hidden)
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
       5. Scroll Progress & Timeline Rail
    ========================================== */
    const progressBar = document.getElementById('scroll-progress-bar');
    const timelineWrapper = document.querySelector('.timeline-wrapper');
    const timelineFill = document.getElementById('timeline-rail-fill');
    const sections = document.querySelectorAll('section[id], header[id]');

    let scrollTicking = false;

    function updateOnScroll() {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 40);
        }

        if (timelineWrapper && timelineFill) {
            const rect = timelineWrapper.getBoundingClientRect();
            const viewportFocus = window.innerHeight * 0.68;
            const filledPx = viewportFocus - rect.top;
            const pct = Math.min(100, Math.max(0, (filledPx / rect.height) * 100));
            timelineFill.style.height = `${pct}%`;
        }

        document.querySelectorAll('.reveal-item.will-animate:not(.in-view)').forEach(el => {
            if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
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
       7. Skill Category Filtering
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

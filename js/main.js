/* 
   CC Time Palace - Main Interactivity and Animations Controller
   Handles: GSAP page entries, navbar scroll styles, category filtering, testimonials touch slider, forms, and custom cursor/magnetic hover effects.
*/

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize AOS (Animate on Scroll)
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            easing: 'ease-out-cubic',
            once: true,
            offset: 120
        });
    }

    // 2. Mobile Responsive Drawer Toggle
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            // Toggle hamburger icon between menu and close
            const icon = mobileToggle.querySelector('i');
            if (icon) {
                if (navMenu.classList.contains('active')) {
                    icon.setAttribute('data-lucide', 'x');
                } else {
                    icon.setAttribute('data-lucide', 'menu');
                }
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons();
                }
            }
        });

        // Close mobile drawer when link clicked
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                const icon = mobileToggle.querySelector('i');
                if (icon) {
                    icon.setAttribute('data-lucide', 'menu');
                    if (typeof lucide !== 'undefined') {
                        lucide.createIcons();
                    }
                }
            });
        });
    }

    // 3. Navbar Scroll Class addition
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 4. GSAP Entrances & Scrolling Stats Count-Up
    if (typeof gsap !== 'undefined') {
        // Hero Section entrance transitions
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        
        tl.from('.hero-subtitle', { y: 30, opacity: 0, duration: 0.8, delay: 0.2 })
          .from('.hero-title', { y: 50, opacity: 0, duration: 1 }, '-=0.6')
          .from('.hero-desc', { y: 30, opacity: 0, duration: 0.8 }, '-=0.6')
          .from('.hero-ctas', { y: 20, opacity: 0, duration: 0.6 }, '-=0.5');

        // ScrollTrigger: Counting Up Stats in About Section
        if (typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);

            const statNumbers = document.querySelectorAll('.stat-number');
            statNumbers.forEach(stat => {
                const target = parseInt(stat.getAttribute('data-target'), 10);
                const suffix = stat.getAttribute('data-suffix') || '';
                
                gsap.fromTo(stat, 
                    { textContent: 0 }, 
                    {
                        textContent: target,
                        duration: 2.5,
                        ease: 'power1.out',
                        scrollTrigger: {
                            trigger: stat,
                            start: 'top 85%',
                            toggleActions: 'play none none none'
                        },
                        snap: { textContent: 1 },
                        onUpdate: function() {
                            stat.textContent = Math.ceil(stat.textContent) + suffix;
                        }
                    }
                );
            });
        }
    }

    // 5. Featured Section Watches Filter
    const filterButtons = document.querySelectorAll('.filter-btn');
    const watchCards = document.querySelectorAll('.watch-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            watchCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                // GSAP card transition for filter
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                    if (typeof gsap !== 'undefined') {
                        gsap.fromTo(card, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4 });
                    }
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // 6. Testimonial Custom Slider with Mobile Drag/Swipe Support
    const slider = document.getElementById('testimonials-slider');
    const slides = document.querySelectorAll('.testimonial-slide');
    const dotsContainer = document.getElementById('slider-dots');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    
    if (slider && slides.length > 0) {
        let currentIndex = 0;
        let startX = 0;
        let currentX = 0;
        let isDragging = false;
        let autoPlayTimer = null;

        // Generate slide indicator dots
        slides.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (index === 0) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(index));
            dotsContainer.appendChild(dot);
        });

        const dots = document.querySelectorAll('.dot');

        function updateSlider() {
            slider.style.transform = `translateX(-${currentIndex * 100}%)`;
            dots.forEach((dot, index) => {
                if (index === currentIndex) dot.classList.add('active');
                else dot.classList.remove('active');
            });
            resetAutoPlay();
        }

        function goToSlide(index) {
            currentIndex = index;
            updateSlider();
        }

        function nextSlide() {
            currentIndex = (currentIndex + 1) % slides.length;
            updateSlider();
        }

        function prevSlide() {
            currentIndex = (currentIndex - 1 + slides.length) % slides.length;
            updateSlider();
        }

        // Click Event Handlers
        if (nextBtn) nextBtn.addEventListener('click', nextSlide);
        if (prevBtn) prevBtn.addEventListener('click', prevSlide);

        // Touch & Mouse Drag Gesture support
        slider.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isDragging = true;
            clearInterval(autoPlayTimer);
        });

        slider.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            currentX = e.touches[0].clientX;
            const diffX = startX - currentX;
            // Prevent scrolling page while sliding testimonial
            if (Math.abs(diffX) > 10) {
                e.preventDefault();
            }
        });

        slider.addEventListener('touchend', (e) => {
            if (!isDragging) return;
            isDragging = false;
            const diffX = startX - currentX;
            if (Math.abs(diffX) > 50) {
                if (diffX > 0) nextSlide();
                else prevSlide();
            }
        });

        // Mouse drag support for desktop
        slider.addEventListener('mousedown', (e) => {
            startX = e.clientX;
            isDragging = true;
            clearInterval(autoPlayTimer);
            slider.style.cursor = 'grabbing';
        });

        slider.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            currentX = e.clientX;
        });

        window.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            slider.style.cursor = 'grab';
            const diffX = startX - currentX;
            if (Math.abs(diffX) > 80) {
                if (diffX > 0) nextSlide();
                else prevSlide();
            }
        });

        // Auto play function
        function startAutoPlay() {
            autoPlayTimer = setInterval(nextSlide, 6000);
        }

        function resetAutoPlay() {
            clearInterval(autoPlayTimer);
            startAutoPlay();
        }

        startAutoPlay();
    }

    // 7. Interactive Boutique Contact Form Validation & Anti-Spam HoneyPot
    const contactForm = document.getElementById('boutique-contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Honeypot anti-spam check (hidden field)
            const honeypot = document.getElementById('form-honeypot');
            if (honeypot && honeypot.value !== '') {
                console.log('Spam bot detected!');
                return; // Silently reject
            }

            const name = document.getElementById('form-name').value.trim();
            const email = document.getElementById('form-email').value.trim();
            const message = document.getElementById('form-message').value.trim();
            const statusBox = document.getElementById('form-status-msg');

            // Quick reset status
            statusBox.className = 'form-status';
            statusBox.style.display = 'none';

            // Validations
            if (name === '' || email === '' || message === '') {
                statusBox.textContent = 'Please fill out all fields.';
                statusBox.classList.add('error');
                statusBox.style.display = 'block';
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                statusBox.textContent = 'Please enter a valid email address.';
                statusBox.classList.add('error');
                statusBox.style.display = 'block';
                return;
            }

            // Simulate form submission
            statusBox.textContent = 'Sending your request...';
            statusBox.classList.add('success');
            statusBox.style.display = 'block';

            setTimeout(() => {
                statusBox.textContent = 'Thank you! Your watch showroom inquiry has been received. Our shop representative will contact you shortly.';
                contactForm.reset();
            }, 1500);
        });
    }

    // 8. Interactive Newsletter form
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('.newsletter-input');
            const email = emailInput.value.trim();

            if (email === '') return;

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Please enter a valid email.');
                return;
            }

            alert('Subscribed successfully! Welcome to the CC Time Palace legacy list.');
            emailInput.value = '';
        });
    }

    // 9. Premium Magnetic Hover Button Effect
    const magneticBtns = document.querySelectorAll('.btn-primary, .btn-secondary, .slider-arrow, .buy-btn');
    
    magneticBtns.forEach(btn => {
        btn.addEventListener('mousemove', function(e) {
            const bounds = btn.getBoundingClientRect();
            const x = e.clientX - bounds.left - (bounds.width / 2);
            const y = e.clientY - bounds.top - (bounds.height / 2);
            
            // Attract the button slightly in directions of the mouse cursor
            btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
        });

        btn.addEventListener('mouseleave', function() {
            // Restore center
            btn.style.transform = 'translate(0px, 0px)';
        });
    });

    // 10. Purchase / Inquiry Modal Logic
    const quickInquireModal = document.getElementById('quick-inquire-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalWatchTitle = document.getElementById('modal-watch-title');
    const modalWatchPrice = document.getElementById('modal-watch-price');
    const buyButtons = document.querySelectorAll('.buy-btn');

    if (quickInquireModal) {
        buyButtons.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const card = btn.closest('.watch-card');
                if (card) {
                    const name = card.querySelector('.watch-name').textContent;
                    const price = card.querySelector('.watch-price').firstChild.textContent.trim();
                    
                    if (modalWatchTitle) modalWatchTitle.textContent = name;
                    if (modalWatchPrice) modalWatchPrice.textContent = price;

                    quickInquireModal.classList.add('active');
                }
            });
        });

        if (modalCloseBtn) {
            modalCloseBtn.addEventListener('click', () => {
                quickInquireModal.classList.remove('active');
            });
        }

        // Close on background overlay click
        quickInquireModal.addEventListener('click', (e) => {
            if (e.target === quickInquireModal) {
                quickInquireModal.classList.remove('active');
            }
        });
    }

    // Inquire Form submission
    const modalInquireForm = document.getElementById('modal-inquire-form');
    if (modalInquireForm) {
        modalInquireForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const statusBox = document.getElementById('modal-form-status-msg');
            statusBox.style.display = 'none';

            const name = document.getElementById('modal-name').value.trim();
            const phone = document.getElementById('modal-phone').value.trim();

            if (name === '' || phone === '') {
                statusBox.textContent = 'Please enter your details.';
                statusBox.className = 'form-status error';
                statusBox.style.display = 'block';
                return;
            }

            statusBox.textContent = 'Sending watch inquiry...';
            statusBox.className = 'form-status success';
            statusBox.style.display = 'block';

            setTimeout(() => {
                statusBox.textContent = 'Inquiry sent successfully! Our shop representative will call you shortly.';
                setTimeout(() => {
                    modalInquireForm.reset();
                    quickInquireModal.classList.remove('active');
                    statusBox.style.display = 'none';
                }, 2000);
            }, 1200);
        });
    }
});

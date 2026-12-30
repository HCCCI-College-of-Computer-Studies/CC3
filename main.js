/**
 * College of Computer Studies Learning Platform - Main JavaScript
 * Handles navigation, progress tracking, and interactive features
 */

document.addEventListener('DOMContentLoaded', function() {
    // Mobile Menu Toggle
    initMobileMenu();
    
    // Smooth Scrolling for Anchor Links
    initSmoothScroll();
    
    // Active Navigation Highlight
    initActiveNavigation();

    // Back to Syllabus breadcrumb on lesson pages
    initSyllabusBreadcrumb();
    initTableScrolling();
});

/**
 * Initialize Mobile Menu Toggle
 */
function initMobileMenu() {
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (!menuToggle || !navLinks || menuToggle.dataset.initialized) return;
    menuToggle.dataset.initialized = 'true';
    navLinks.id ||= 'main-menu';
    menuToggle.setAttribute('aria-controls', navLinks.id);
    const setOpen = (open) => {
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.classList.toggle('active', open);
        navLinks.classList.toggle('active', open);
    };
    setOpen(false);
    menuToggle.addEventListener('click', () => setOpen(menuToggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', event => {
        if (!menuToggle.contains(event.target) && !navLinks.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            menuToggle.focus();
        }
    });
    navLinks.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
    const mobile = window.matchMedia('(max-width: 768px)');
    mobile.addEventListener('change', () => setOpen(false));
}

/**
 * Initialize Smooth Scrolling
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]:not(.skip-link)').forEach(anchor => {
        anchor.addEventListener('click', function(event) {
            const hash = this.getAttribute('href');
            const target = document.getElementById(hash.slice(1));
            if (!target) return;
            event.preventDefault();
            history.pushState(null, '', hash);
            target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        });
    });
}

/**
 * Initialize Active Navigation Highlighting
 */
function initActiveNavigation() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    
    if (sections.length === 0 || navLinks.length === 0) return;
    
    function highlightNavigation() {
        const scrollPosition = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }
    
    window.addEventListener('scroll', throttle(highlightNavigation, 100));
    highlightNavigation(); // Initial call
}

/**
 * Throttle function for scroll events
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

function initSyllabusBreadcrumb() {
    // Skip syllabus and index pages
    var path = location.pathname;
    if (path.includes('syllabus') || path.endsWith('index.html') || path.endsWith('/') ||
        path.endsWith('lab-exercises.html') || path.endsWith('quiz.html') ||
        path.endsWith('code-playground.html') || path.endsWith('complete-code.html')) return;

    // Find the syllabus link from the nav
    var syllabusLink = document.querySelector('.nav-links a.active');
    if (!syllabusLink) return;

    var href = syllabusLink.getAttribute('href');
    if (!href || href.includes('index.html') || href.includes('lab-exercises')) return;

    // Map syllabus URLs to course names
    var courseNames = {
        'programming1-syllabus.html': 'Programming 1',
        'programming2-syllabus.html': 'Programming 2',
        'oop-syllabus.html': 'Object-Oriented Programming',
        'pf1-oop-syllabus.html': 'PF 1: OOP',
        'ipt1-syllabus.html': 'IPT 1',
        'net1-syllabus.html': 'Networking 1',
        'pd3-syllabus.html': 'PD 3: Cloud Networking',
        'pd4-syllabus.html': 'PD 4: UI and UX Design 1'
    };

    var syllabusFile = href.replace('../', '');
    var courseName = courseNames[syllabusFile] || 'Syllabus';

    var breadcrumb = document.createElement('nav');
    breadcrumb.className = 'syllabus-breadcrumb';
    breadcrumb.setAttribute('aria-label', 'Breadcrumb');
    breadcrumb.innerHTML =
        '<div class="container">' +
            '<a href="' + href + '">' +
                '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                    '<path d="M10 12L6 8l4-4"/>' +
                '</svg>' +
                'Back to ' + courseName + ' Syllabus' +
            '</a>' +
        '</div>';

    var header = document.querySelector('.main-header');
    if (header) header.after(breadcrumb);
}

/** Keep wide tables within a named, keyboard-scrollable region. */
function initTableScrolling() {
    document.querySelectorAll('main table').forEach((table, index) => {
        if (table.closest('.table-scroll')) return;
        const wrapper = document.createElement('div');
        wrapper.className = 'table-scroll';
        wrapper.tabIndex = 0;
        wrapper.setAttribute('role', 'region');
        wrapper.setAttribute('aria-label', table.caption?.textContent.trim() || `Table ${index + 1} - scroll horizontally for more columns`);
        table.before(wrapper);
        wrapper.appendChild(table);
    });
}

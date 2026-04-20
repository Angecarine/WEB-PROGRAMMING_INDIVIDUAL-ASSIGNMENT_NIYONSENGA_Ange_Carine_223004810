// ========== GRAND PLAZA HOTEL - MAIN JAVASCRIPT ==========
// This file handles all interactive functionality across all pages

// ========== UTILITY FUNCTIONS ==========

// Show notification with custom message
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div style="
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#2c3e2f' : '#e74c3c'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
            font-weight: 500;
        ">
            ${message}
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Add animation styles if not already present
if (!document.querySelector('#notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
}

// ========== NUMBER COUNTER ANIMATION ==========
function animateNumbers() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
        const text = stat.innerText;
        const hasPlus = text.includes('+');
        const targetValue = parseInt(text.replace('+', ''));
        
        if (isNaN(targetValue)) return;
        
        let currentValue = 0;
        const duration = 2000; // 2 seconds
        const increment = targetValue / (duration / 16); // 60fps
        
        const updateNumber = () => {
            currentValue += increment;
            if (currentValue < targetValue) {
                stat.innerText = Math.floor(currentValue) + (hasPlus ? '+' : '');
                requestAnimationFrame(updateNumber);
            } else {
                stat.innerText = targetValue + (hasPlus ? '+' : '');
            }
        };
        
        // Start animation when element is visible
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    updateNumber();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(stat);
    });
}

// ========== BACK TO TOP BUTTON ==========
function addScrollToTop() {
    if (!document.querySelector('.scroll-top-btn')) {
        const scrollBtn = document.createElement('button');
        scrollBtn.className = 'scroll-top-btn';
        scrollBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
        scrollBtn.setAttribute('aria-label', 'Scroll to top');
        scrollBtn.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: #e6b17e;
            color: #1e2a2e;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            border: none;
            font-size: 20px;
            cursor: pointer;
            opacity: 0;
            visibility: hidden;
            transition: all 0.3s ease;
            z-index: 999;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        scrollBtn.onclick = () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        
        document.body.appendChild(scrollBtn);
        
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollBtn.style.opacity = '1';
                scrollBtn.style.visibility = 'visible';
            } else {
                scrollBtn.style.opacity = '0';
                scrollBtn.style.visibility = 'hidden';
            }
        });
        
        // Add hover effect
        scrollBtn.addEventListener('mouseenter', () => {
            scrollBtn.style.transform = 'translateY(-3px)';
            scrollBtn.style.background = '#cf9f6e';
        });
        
        scrollBtn.addEventListener('mouseleave', () => {
            scrollBtn.style.transform = 'translateY(0)';
            scrollBtn.style.background = '#e6b17e';
        });
    }
}

// ========== ORDER PAGE FUNCTIONALITY ==========
function handleOrderSubmit(event) {
    if (event) event.preventDefault();
    
    const fullname = document.getElementById('fullname')?.value;
    const email = document.getElementById('email')?.value;
    const phone = document.getElementById('phone')?.value;
    const room = document.getElementById('room')?.value || 'Not specified';
    const specialInstructions = document.getElementById('special')?.value || 'None';
    
    if (!fullname || !email || !phone) {
        showNotification('❌ Please fill in all required fields!', 'error');
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('❌ Please enter a valid email address!', 'error');
        return false;
    }
    
    const checkboxes = document.querySelectorAll('#orderForm input[type="checkbox"]:checked');
    const selectedItems = Array.from(checkboxes).map(cb => ({
        name: cb.value,
        element: cb
    }));
    
    if (selectedItems.length === 0) {
        showNotification('⚠️ Please select at least one item to order!', 'error');
        return false;
    }
    
    let total = 0;
    const itemsList = [];
    selectedItems.forEach(item => {
        const priceMatch = item.name.match(/\$([0-9.]+)/);
        if (priceMatch) {
            const price = parseFloat(priceMatch[1]);
            total += price;
            itemsList.push(`${item.name}`);
        }
    });
    
    const tax = total * 0.08;
    const grandTotal = total + tax;
    
    const orderSummary = `🍽️ ORDER CONFIRMED! 🍽️\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `Customer: ${fullname}\n` +
        `Email: ${email}\n` +
        `Phone: ${phone}\n` +
        `Room: ${room}\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `ITEMS ORDERED:\n` +
        `${itemsList.map((item, i) => `${i+1}. ${item}`).join('\n')}\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `Subtotal: $${total.toFixed(2)}\n` +
        `Tax (8%): $${tax.toFixed(2)}\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `TOTAL: $${grandTotal.toFixed(2)}\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `Special Notes: ${specialInstructions}\n\n` +
        `⏰ Estimated Delivery: 30-45 minutes\n` +
        `📍 Delivering to: ${room !== 'Not specified' ? `Room ${room}` : 'Restaurant Table'}\n\n` +
        `Thank you for ordering from Grand Plaza Hotel! 🎉`;
    
    alert(orderSummary);
    showNotification('✅ Order placed successfully! Check your email for confirmation.', 'success');
    
    document.getElementById('orderForm')?.reset();
    
    console.log('Order placed:', {
        customer: fullname,
        email: email,
        items: itemsList,
        total: grandTotal,
        timestamp: new Date().toISOString()
    });
    
    return false;
}

// ========== CONTACT PAGE FUNCTIONALITY ==========
function handleContactSubmit(event) {
    if (event) event.preventDefault();
    
    const name = document.getElementById('contact-name')?.value;
    const email = document.getElementById('contact-email')?.value;
    const subject = document.getElementById('contact-subject')?.value;
    const message = document.getElementById('contact-message')?.value;
    
    if (!name || !email || !message) {
        showNotification('❌ Please fill in all required fields!', 'error');
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('❌ Please enter a valid email address!', 'error');
        return false;
    }
    
    const contactMessage = `✅ Message Sent Successfully!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `Dear ${name},\n\n` +
        `Thank you for contacting Grand Plaza Hotel.\n\n` +
        `Subject: ${subject}\n` +
        `Your Message: "${message.substring(0, 150)}${message.length > 150 ? '...' : ''}"\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `We have received your inquiry and will respond within 24 hours.\n\n` +
        `A confirmation email has been sent to: ${email}\n\n` +
        `Warm regards,\n` +
        `Grand Plaza Hotel Team 🏨`;
    
    alert(contactMessage);
    showNotification('📨 Message sent! We\'ll contact you soon.', 'success');
    
    document.getElementById('contactForm')?.reset();
    
    console.log('Contact form submitted:', {
        name: name,
        email: email,
        subject: subject,
        timestamp: new Date().toISOString()
    });
    
    return false;
}

// ========== GALLERY PAGE FUNCTIONALITY ==========
function initGalleryTracking() {
    const galleryCards = document.querySelectorAll('.gallery-card');
    galleryCards.forEach((card, index) => {
        card.addEventListener('click', function() {
            const itemName = this.querySelector('h3')?.innerText || 'Menu Item';
            console.log(`Gallery clicked: ${itemName} - Redirecting to Order page`);
            showNotification(`🖱️ Taking you to order ${itemName}...`, 'success');
        });
    });
}

// ========== ACTIVE NAVIGATION HIGHLIGHT ==========
function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// ========== FORM VALIDATION HELPERS ==========
function validatePhoneNumber(phone) {
    const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    return phoneRegex.test(phone);
}

function formatPhoneNumber(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 6) {
        value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    } else if (value.length >= 3) {
        value = value.replace(/(\d{3})(\d{1,3})/, '($1) $2');
    }
    input.value = value;
}

// ========== NEWSLETTER HANDLER ==========
window.handleNewsletterSubmit = function(event) {
    event.preventDefault();
    const email = event.target.querySelector('input[type="email"]').value;
    if (email) {
        showNotification(`✅ Thanks for subscribing!\n\nWe'll send updates to: ${email}\n\nYou'll receive 10% off your first order!`, 'success');
        event.target.reset();
    }
    return false;
};

// ========== MOBILE MENU TOGGLE ==========
function initMobileMenu() {
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', function() {
            navLinks.classList.toggle('show');
            // Change icon
            const icon = mobileBtn.querySelector('i');
            if (navLinks.classList.contains('show')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
}

// ========== INITIALIZE ALL FUNCTIONALITY ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('Grand Plaza Hotel - Website Loaded 🏨');
    
    // Set active navigation link
    setActiveNavLink();
    
    // Initialize gallery tracking
    initGalleryTracking();
    
    // Add scroll to top button
    addScrollToTop();
    
    // Initialize number counter animation
    animateNumbers();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Add phone number formatting
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function() {
            formatPhoneNumber(this);
        });
    });
    
    // Add hover effect for table rows
    const tableRows = document.querySelectorAll('.menu-table tr');
    tableRows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.transition = 'background 0.2s';
        });
    });
});

// ========== EXPORT FUNCTIONS FOR GLOBAL USE ==========
window.handleOrderSubmit = handleOrderSubmit;
window.handleContactSubmit = handleContactSubmit;
window.showNotification = showNotification;
window.validatePhoneNumber = validatePhoneNumber;
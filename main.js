document.addEventListener('DOMContentLoaded', () => {
    // State
    let currentUser = null; // { loggedIn: boolean, role: string }
    let allEvents = [];

    // DOM Elements
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.page-section');
    const btnLoginNav = document.getElementById('btn-login-nav');
    const btnLogoutNav = document.getElementById('btn-logout-nav');
    const navMyTickets = document.getElementById('nav-my-tickets');
    const navAdmin = document.getElementById('nav-admin');
    const eventSearch = document.getElementById('event-search');
    const categoryFilter = document.getElementById('category-filter');

    // Theme logic
    const themeToggleBtn = document.getElementById('theme-toggle');
    let currentTheme = localStorage.getItem('theme') || 'dark';
    
    function updateThemeUI() {
        document.documentElement.setAttribute('data-theme', currentTheme);
        const themeIcon = themeToggleBtn.querySelector('i, svg');
        if (themeIcon) {
            themeIcon.setAttribute('data-lucide', currentTheme === 'dark' ? 'sun' : 'moon');
            lucide.createIcons();
        }
    }
    updateThemeUI();

    themeToggleBtn.addEventListener('click', () => {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('theme', currentTheme);
        updateThemeUI();
    });

    // Navigation Logic
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            showSection(targetId);
            
            // Load specific data on navigation
            if (targetId === 'events-section') loadEvents();
            if (targetId === 'tickets-section') loadMyTickets();
            if (targetId === 'admin-section') loadAdminTickets();
        });
    });

    function showSection(sectionId) {
        sections.forEach(sec => sec.style.display = 'none');
        const activeSec = document.getElementById(sectionId);
        if(activeSec) {
            activeSec.style.display = 'block';
            window.scrollTo(0,0);
        }
    }

    // Authentication moved to login.html

    btnLogoutNav.addEventListener('click', async () => {
        await fetch('/api/logout', { method: 'POST' });
        checkSession();
        showSection('home-section');
    });

    // Session Management
    async function checkSession() {
        try {
            const res = await fetch('/api/session');
            const data = await res.json();
            currentUser = data;

            if (data.loggedIn) {
                btnLoginNav.style.display = 'none';
                btnLogoutNav.style.display = 'block';
                navMyTickets.style.display = 'block';
                if (data.role === 'admin') {
                    navAdmin.style.display = 'block';
                } else {
                    navAdmin.style.display = 'none';
                }
            } else {
                btnLoginNav.style.display = 'block';
                btnLogoutNav.style.display = 'none';
                navMyTickets.style.display = 'none';
                navAdmin.style.display = 'none';
            }
        } catch (err) {
            console.error('Session check failed', err);
        }
    }

    // Filter Logic
    if (eventSearch) {
        eventSearch.addEventListener('input', filterAndRenderEvents);
    }
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterAndRenderEvents);
    }

    function filterAndRenderEvents() {
        const searchTerm = eventSearch.value.toLowerCase();
        const category = categoryFilter.value;

        const filtered = allEvents.filter(ev => {
            const matchesSearch = ev.title.toLowerCase().includes(searchTerm) || 
                                 ev.description.toLowerCase().includes(searchTerm) ||
                                 ev.location.toLowerCase().includes(searchTerm);
            const matchesCategory = category === 'All' || ev.category === category;
            return matchesSearch && matchesCategory;
        });

        renderEvents(document.getElementById('all-events-container'), filtered, 'all');
    }

    const renderEvents = (container, eventList, prefix) => {
        container.innerHTML = '';
        if (eventList.length === 0) {
            container.innerHTML = '<p style="grid-column:1/-1; text-align:center; padding: 2rem; color:var(--text-secondary);">No events found matching your criteria.</p>';
            return;
        }
        eventList.forEach(ev => {
            const el = document.createElement('div');
            el.className = 'event-card';
            el.innerHTML = `
                <img src="${ev.image}" alt="${ev.title}" class="event-img">
                <div class="event-content">
                    <span class="category-tag">${ev.category || 'General'}</span>
                    <h3 class="event-title">${ev.title}</h3>
                    <p class="event-desc">${ev.description}</p>
                    <div class="event-meta">
                        <span>📅 ${ev.date} at ${ev.time}</span>
                        <span>📍 ${ev.location}</span>
                    </div>
                    <div class="event-meta">
                        <span>🎫 ${ev.available_tickets} tickets left</span>
                        <span class="price">$${ev.price.toFixed(2)}</span>
                    </div>
                    ${currentUser && currentUser.loggedIn ? `
                        <div class="seat-selection" id="seat-sel-${prefix}-${ev.id}">
                            <div class="seat-option active" onclick="selectSeat('${prefix}-${ev.id}', 'General', ${ev.price})">
                                <input type="radio" name="seat-${prefix}-${ev.id}" value="General" checked>
                                General
                            </div>
                            <div class="seat-option" onclick="selectSeat('${prefix}-${ev.id}', 'VIP', ${ev.price})">
                                <input type="radio" name="seat-${prefix}-${ev.id}" value="VIP">
                                VIP (2x Price)
                            </div>
                        </div>
                        <div class="book-controls" style="align-items: center;">
                            <input type="number" class="qty-input" min="1" max="${ev.available_tickets}" value="1" id="qty-${prefix}-${ev.id}" oninput="updatePrice('${prefix}-${ev.id}', ${ev.price})">
                            <span style="font-weight: 600; font-size: 1.1rem; color: var(--text-primary); margin: 0 10px;">Total: $<span id="total-price-${prefix}-${ev.id}">${ev.price.toFixed(2)}</span></span>
                            <button class="btn-primary" onclick="bookTicket(${ev.id}, '${prefix}-${ev.id}')">Book Now</button>
                        </div>
                    ` : `<p style="color:var(--text-secondary);font-size:0.9rem;">Log in to book</p>`}
                </div>
            `;
            container.appendChild(el);
        });
        lucide.createIcons();
    };

    window.selectSeat = (inputId, type, basePrice) => {
        const container = document.getElementById(`seat-sel-${inputId}`);
        const options = container.querySelectorAll('.seat-option');
        options.forEach(opt => {
            opt.classList.remove('active');
            const radio = opt.querySelector('input');
            if (radio.value === type) {
                opt.classList.add('active');
                radio.checked = true;
            }
        });
        updatePrice(inputId, basePrice);
    };

    // Load Events
    async function loadEvents() {
        try {
            const res = await fetch('/api/events');
            allEvents = await res.json();
            
            renderEvents(document.getElementById('all-events-container'), allEvents, 'all');
            
            // For feature section, just show first 6
            const featuredContainer = document.getElementById('featured-events-container');
            if(featuredContainer) renderEvents(featuredContainer, allEvents.slice(0, 6), 'feat');

        } catch (err) {
            console.error('Failed to load events', err);
        }
    }

    // Dynamic Price Update
    window.updatePrice = (inputId, basePrice) => {
        const qtyInput = document.getElementById(`qty-${inputId}`);
        const seatType = document.querySelector(`input[name="seat-${inputId}"]:checked`).value;
        const actualPrice = seatType === 'VIP' ? basePrice * 2 : basePrice;
        
        let quantity = parseInt(qtyInput.value);
        if (isNaN(quantity) || quantity < 1) {
            quantity = 1;
        }
        document.getElementById(`total-price-${inputId}`).innerText = (quantity * actualPrice).toFixed(2);
    };

    // Book Ticket global function
    window.bookTicket = async (eventId, inputId) => {
        const qtyInput = document.getElementById(`qty-${inputId}`);
        const quantity = parseInt(qtyInput.value);
        const seat_type = document.querySelector(`input[name="seat-${inputId}"]:checked`).value;

        if (quantity < 1) {
            alert('Please select at least 1 ticket.');
            return;
        }

        try {
            const res = await fetch('/api/book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ event_id: eventId, quantity, seat_type })
            });
            const data = await res.json();
            if (res.ok) {
                alert('Booking successful!');
                loadEvents(); // refresh ticket counts
                loadMyTickets();
            } else {
                alert('Error: ' + data.error);
            }
        } catch (err) {
            alert('Failed to book ticket.');
        }
    };

    // Load User Tickets
    async function loadMyTickets() {
        if (!currentUser || !currentUser.loggedIn) return;
        try {
            const res = await fetch('/api/my-tickets');
            const tickets = await res.json();
            const container = document.getElementById('my-tickets-container');
            container.innerHTML = '';

            if (tickets.length === 0) {
                container.innerHTML = '<p style="grid-column: 1/-1; text-align:center;">You have no booked tickets yet.</p>';
            }

            tickets.forEach(tick => {
                const el = document.createElement('div');
                el.className = 'event-card';
                el.innerHTML = `
                    <div class="event-content">
                        <h3 class="event-title">${tick.title}</h3>
                        <div class="event-meta">
                            <span>📅 ${tick.date} at ${tick.time}</span>
                        </div>
                        <div class="event-meta">
                            <span>📍 ${tick.location}</span>
                        </div>
                        <hr style="border-color: rgba(255,255,255,0.1); margin: 1rem 0;">
                        <p><strong>Seat Type:</strong> <span class="category-tag">${tick.seat_type}</span></p>
                        <p><strong>Quantity:</strong> ${tick.quantity}</p>
                        <p><strong>Total Paid:</strong> <span class="price">$${tick.total_price.toFixed(2)}</span></p>
                        <p style="font-size:0.8rem; color:var(--text-secondary); margin-bottom: 1rem;">Booked on: ${new Date(tick.booking_date).toLocaleString()}</p>
                        
                        <button class="btn-outline" style="width:100%;" onclick="openReceiptModal(${tick.ticketId})">Download Receipt</button>
                    </div>
                `;
                container.appendChild(el);
            });
        } catch (err) {
            console.error('Failed to load tickets', err);
        }
    }

    // Load Admin Tickets
    async function loadAdminTickets() {
        if (!currentUser || currentUser.role !== 'admin') return;
        try {
            const res = await fetch('/api/admin/tickets');
            const tickets = await res.json();
            const tbody = document.getElementById('admin-table-body');
            tbody.innerHTML = '';

            tickets.forEach(tick => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>#${tick.ticketId.toString().padStart(5, '0')}</td>
                    <td>${tick.username} <br><small style="color:var(--text-secondary);">${tick.email}</small></td>
                    <td>${tick.title} <br><small class="category-tag" style="margin-top:0.3rem;">${tick.seat_type}</small></td>
                    <td>${tick.quantity}</td>
                    <td class="price" style="font-size: 1rem;">$${tick.total_price.toFixed(2)}</td>
                    <td>${new Date(tick.booking_date).toLocaleString()}</td>
                `;
                tbody.appendChild(tr);
            });
        } catch (err) {
            console.error('Failed to load admin tickets', err);
        }
    }

    // Receipt Modal Logic
    const modal = document.getElementById('receipt-modal');
    const closeBtn = document.getElementById('close-receipt');
    const downloadBtn = document.getElementById('download-pdf-btn');

    closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    window.openReceiptModal = async (ticketId) => {
        try {
            const res = await fetch(`/api/ticket/${ticketId}`);
            const data = await res.json();
            
            if (res.ok) {
                document.getElementById('r-id').textContent = data.ticketId.toString().padStart(6, '0');
                document.getElementById('r-date').textContent = new Date(data.booking_date).toLocaleString();
                document.getElementById('r-event').textContent = data.title;
                document.getElementById('r-location').textContent = data.location;
                document.getElementById('r-time').textContent = `${data.date} at ${data.time}`;
                document.getElementById('r-qty').textContent = `${data.quantity} (${data.seat_type})`;
                document.getElementById('r-price').textContent = (data.total_price / data.quantity).toFixed(2);
                document.getElementById('r-total').textContent = data.total_price.toFixed(2);
                
                modal.classList.add('active');
            } else {
                alert('Failed to load receipt information.');
            }
        } catch (err) {
            alert('Failed to fetch receipt.');
        }
    };

    downloadBtn.addEventListener('click', () => {
        const element = document.getElementById('receipt-print');
        const opt = {
            margin:       1,
            filename:     'event-receipt.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2 },
            jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        html2pdf().set(opt).from(element).save();
    });

    // Initialize
    checkSession().then(() => {
        loadEvents();
    });
});

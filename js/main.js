document.addEventListener('DOMContentLoaded', () => {
    // Theme Switcher Logic
    const body = document.body;

    const updateThemeIcon = (theme) => {
        const themeToggles = document.querySelectorAll('.theme-toggle');
        themeToggles.forEach(toggle => {
            toggle.innerHTML = theme === 'dark' 
                ? '<i class="bi bi-sun"></i>' 
                : '<i class="bi bi-moon"></i>';
        });
    };

    // Initialize theme state from localStorage or attribute
    const currentTheme = localStorage.getItem('theme') || (body.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    if (currentTheme === 'dark') {
        body.setAttribute('data-theme', 'dark');
        document.documentElement.setAttribute('data-theme', 'dark');
    }
    updateThemeIcon(currentTheme);

    document.querySelectorAll('.theme-toggle').forEach(toggle => {
        toggle.addEventListener('click', () => {
            const isDark = body.getAttribute('data-theme') === 'dark';
            const newTheme = isDark ? 'light' : 'dark';
            
            if (newTheme === 'dark') {
                body.setAttribute('data-theme', 'dark');
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
            } else {
                body.removeAttribute('data-theme');
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
            }
            updateThemeIcon(newTheme);
        });
    });

    // RTL Switcher Logic
    const updateRtlState = (isRtl) => {
        const rtlToggles = document.querySelectorAll('.rtl-toggle');
        if (isRtl) {
            body.setAttribute('dir', 'rtl');
            document.documentElement.setAttribute('dir', 'rtl');
            rtlToggles.forEach(toggle => toggle.classList.add('active'));
        } else {
            body.removeAttribute('dir');
            document.documentElement.removeAttribute('dir');
            rtlToggles.forEach(toggle => toggle.classList.remove('active'));
        }
    };

    if (localStorage.getItem('dir') === 'rtl') {
        updateRtlState(true);
    }

    document.querySelectorAll('.rtl-toggle').forEach(toggle => {
        toggle.addEventListener('click', () => {
            const isRtl = body.getAttribute('dir') === 'rtl';
            const nextRtl = !isRtl;
            updateRtlState(nextRtl);
            localStorage.setItem('dir', nextRtl ? 'rtl' : 'ltr');
            if (typeof showToastNotification === 'function') {
                showToastNotification(`Layout direction set to ${nextRtl ? 'RTL (Right-to-Left)' : 'LTR (Left-to-Right)'}`);
            }
        });
    });

    // Sticky Header and Top-to-Bottom Floating Scroll Icon
    const scrollToTopBtn = document.getElementById('scrollToTop');
    
    const updateScrollBtn = () => {
        if (!scrollToTopBtn) return;
        if (window.scrollY > 300) {
            scrollToTopBtn.innerHTML = '<i class="bi bi-arrow-up-short"></i>';
            scrollToTopBtn.setAttribute('title', 'Scroll to Top');
        } else {
            scrollToTopBtn.innerHTML = '<i class="bi bi-arrow-down-short"></i>';
            scrollToTopBtn.setAttribute('title', 'Scroll to Bottom');
        }
    };

    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add('shadow-sm');
            } else {
                navbar.classList.remove('shadow-sm');
            }
        }
        updateScrollBtn();
    });

    updateScrollBtn();

    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', () => {
            if (window.scrollY > 300) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            }
        });

        // Hide floating scroll button when mobile menu is expanded
        document.querySelectorAll('.navbar-collapse').forEach(collapseEl => {
            collapseEl.addEventListener('show.bs.collapse', () => {
                scrollToTopBtn.style.opacity = '0';
                scrollToTopBtn.style.pointerEvents = 'none';
            });
            collapseEl.addEventListener('hidden.bs.collapse', () => {
                scrollToTopBtn.style.opacity = '0.95';
                scrollToTopBtn.style.pointerEvents = 'auto';
            });
        });
    }

    // Dynamic Active Menu Highlighting
    const currentLocation = window.location.href;
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link, .dropdown-item');
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.href === currentLocation || (currentLocation.endsWith('/') && link.href.endsWith('index.html'))) {
            link.classList.add('active');
            const parentDropdown = link.closest('.dropdown');
            if (parentDropdown) {
                const parentToggle = parentDropdown.querySelector('.dropdown-toggle');
                if (parentToggle) parentToggle.classList.add('active');
            }
        }
    });

    // Intersection Observer for Animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('section, .card').forEach(el => observer.observe(el));

    // ── Transit Interactive Features ──

    // 1. Interactive Maps (Live Bus, Contact Depot & District Fleet Coverage)
    const trackerCanvas = document.getElementById('liveBusMapCanvas');
    if (trackerCanvas) {
        initLiveBusMap(trackerCanvas);
    }

    const districtMapEl = document.getElementById('districtFleetMap');
    if (districtMapEl) {
        initDistrictFleetMap();
    }

    const contactCanvas = document.getElementById('contactMapCanvas');
    const contactIframe = document.getElementById('contactMapIframe');
    if (contactCanvas) {
        initContactDepotMap(contactCanvas);
        if (contactIframe) {
            contactIframe.addEventListener('error', () => {
                contactCanvas.classList.remove('d-none');
                contactIframe.classList.add('d-none');
            });
        }
    }

    // 2. Parent Dashboard Child Switcher
    const childPillBtns = document.querySelectorAll('.child-pill-btn');
    childPillBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            childPillBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const childName = btn.dataset.childName || 'Emma Watson';
            const busNo = btn.dataset.busNo || 'Bus #14';
            
            const childTitleEl = document.getElementById('dashChildTitle');
            if (childTitleEl) childTitleEl.textContent = `${childName}'s Transport Overview`;
            
            const childBusEl = document.getElementById('dashChildBusTag');
            if (childBusEl) childBusEl.textContent = busNo;

            // Trigger feedback toast or highlight update
            showToastNotification(`Switched tracking view to ${childName} (${busNo})`);
        });
    });

    // 3. Report Student Absence Today
    const absenceBtn = document.getElementById('btnReportAbsence');
    if (absenceBtn) {
        absenceBtn.addEventListener('click', () => {
            const isConfirmed = confirm("Are you sure you want to mark your child as ABSENT for today's afternoon transport? Driver will be notified immediately.");
            if (isConfirmed) {
                absenceBtn.classList.remove('btn-outline-danger');
                absenceBtn.classList.add('btn-secondary');
                absenceBtn.disabled = true;
                absenceBtn.innerHTML = `<i class="bi bi-check-circle-fill me-2"></i>Absence Logged for Today`;
                showToastNotification("Absence alert sent to Driver David Miller and Dispatch.");
                localStorage.setItem('child_absence_today', 'true');
            }
        });
    }

    // 4. Interactive Subscription Cost Calculator (Pricing Page)
    const calcPlanSelect = document.getElementById('calcPlanSelect');
    const calcChildCount = document.getElementById('calcChildCount');
    const calcDistance = document.getElementById('calcDistanceSlider');
    const calcDistanceVal = document.getElementById('calcDistanceVal');
    const calcOutputPrice = document.getElementById('calcTotalPrice');

    if (calcPlanSelect && calcChildCount && calcDistance && calcOutputPrice) {
        const updatePrice = () => {
            let planBase = 149;
            if (calcPlanSelect.value === 'single') planBase = 89;
            if (calcPlanSelect.value === 'vip') planBase = 219;

            const children = parseInt(calcChildCount.value) || 1;
            const dist = parseFloat(calcDistance.value) || 5;
            
            if (calcDistanceVal) calcDistanceVal.textContent = `${dist} Miles`;

            let siblingDiscount = children === 2 ? 0.85 : (children >= 3 ? 0.75 : 1.0);
            let distMultiplier = 1 + (dist - 1) * 0.03;

            let total = Math.round(planBase * children * siblingDiscount * distMultiplier);
            calcOutputPrice.innerHTML = `$${total}<span class="fs-6 text-muted">/month</span>`;
        };

        calcPlanSelect.addEventListener('change', updatePrice);
        calcChildCount.addEventListener('change', updatePrice);
        calcDistance.addEventListener('input', updatePrice);
        updatePrice();
    }

    // 5. Interactive Route Search & Filter
    const routeSearchInput = document.getElementById('routeSearchInput');
    const routeSchoolFilter = document.getElementById('routeSchoolFilter');
    const routeCards = document.querySelectorAll('.route-card-item');

    if (routeSearchInput || routeSchoolFilter) {
        const filterRoutes = () => {
            const query = (routeSearchInput ? routeSearchInput.value : '').toLowerCase().trim();
            const school = (routeSchoolFilter ? routeSchoolFilter.value : 'all').toLowerCase();

            routeCards.forEach(card => {
                const cardText = card.textContent.toLowerCase();
                const cardSchool = (card.dataset.school || '').toLowerCase();

                const matchesQuery = !query || cardText.includes(query);
                const matchesSchool = school === 'all' || cardSchool.includes(school);

                if (matchesQuery && matchesSchool) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        };

        if (routeSearchInput) routeSearchInput.addEventListener('input', filterRoutes);
        if (routeSchoolFilter) routeSchoolFilter.addEventListener('change', filterRoutes);
    }

    // 6. Quick Demo Login Handler
    const btnDemoLogin = document.getElementById('btnDemoLogin');
    if (btnDemoLogin) {
        btnDemoLogin.addEventListener('click', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('emailInput');
            const passInput = document.getElementById('passwordInput');
            if (emailInput) emailInput.value = "sarah.jenkins@parentportal.org";
            if (passInput) passInput.value = "••••••••••••";
            showToastNotification("Logging in as Parent: Sarah Jenkins...");
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 800);
        });
    }
});

// Canvas Live Bus Tracking Simulator
function initLiveBusMap(canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.parentElement.clientWidth || 600;
    let height = canvas.height = 380;

    window.addEventListener('resize', () => {
        width = canvas.width = canvas.parentElement.clientWidth || 600;
        height = canvas.height = 380;
    });

    function getWaypoints(w, h) {
        return [
            { x: 0.12 * w, y: 0.75 * h, label: "Stop 1: Oak Ridge", time: "07:30 AM", status: "Passed" },
            { x: 0.35 * w, y: 0.40 * h, label: "Stop 2: Maple Ave", time: "07:42 AM", status: "Emma Boarded" },
            { x: 0.62 * w, y: 0.65 * h, label: "Stop 3: Willow Creek", time: "07:52 AM", status: "Next Stop (~4 min)" },
            { x: 0.88 * w, y: 0.25 * h, label: "Lincoln High Gate A", time: "08:05 AM", status: "Destination" }
        ];
    }

    let t = 0.48; // Current position along route path (0 to 1)
    let speedMph = 28;

    function draw() {
        ctx.clearRect(0, 0, width, height);
        const waypoints = getWaypoints(width, height);

        // Dark Map Grid Background
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(0, 0, width, height);

        // Grid lines
        ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
        ctx.lineWidth = 1;
        for (let x = 0; x < width; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y < height; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // Draw Road Path
        ctx.beginPath();
        ctx.moveTo(waypoints[0].x, waypoints[0].y);
        for (let i = 1; i < waypoints.length; i++) {
            ctx.lineTo(waypoints[i].x, waypoints[i].y);
        }
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();

        // Active Traversed Route (Glow Amber)
        ctx.beginPath();
        ctx.moveTo(waypoints[0].x, waypoints[0].y);

        // Calculate bus position along polyline segment
        let totalSegments = waypoints.length - 1;
        let segmentIndex = Math.min(Math.floor(t * totalSegments), totalSegments - 1);
        let segmentProgress = (t * totalSegments) - segmentIndex;

        let p1 = waypoints[segmentIndex];
        let p2 = waypoints[segmentIndex + 1];

        for (let i = 1; i <= segmentIndex; i++) {
            ctx.lineTo(waypoints[i].x, waypoints[i].y);
        }
        let busX = p1.x + (p2.x - p1.x) * segmentProgress;
        let busY = p1.y + (p2.y - p1.y) * segmentProgress;

        ctx.lineTo(busX, busY);
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 8;
        ctx.stroke();

        // Draw Stop Nodes
        waypoints.forEach((wp, idx) => {
            let isPassed = idx <= segmentIndex;
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, isPassed ? 7 : 6, 0, Math.PI * 2);
            ctx.fillStyle = isPassed ? "#10B981" : "#64748B";
            ctx.fill();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.stroke();

            // Label with backdrop pill for maximum readability
            ctx.save();
            ctx.font = width < 480 ? "bold 9px Jost, sans-serif" : "bold 11px Jost, sans-serif";
            ctx.textAlign = "center";
            let labelText = wp.label;
            let labelWidth = ctx.measureText(labelText).width + 8;
            ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
            ctx.fillRect(wp.x - labelWidth / 2, wp.y + 7, labelWidth, 16);
            ctx.fillStyle = "#F8FAFC";
            ctx.fillText(labelText, wp.x, wp.y + 19);
            ctx.restore();
        });

        // Draw Moving School Bus Marker
        ctx.save();
        ctx.translate(busX, busY);

        // Bus Pulse Circle
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(245, 158, 11, 0.25)";
        ctx.fill();

        // Bus Icon Body
        ctx.beginPath();
        ctx.roundRect(-14, -10, 28, 20, 4);
        ctx.fillStyle = "#F59E0B";
        ctx.fill();
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Bus Windows
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(-10, -7, 6, 5);
        ctx.fillRect(-2, -7, 6, 5);
        ctx.fillRect(6, -7, 5, 5);

        // Wheels
        ctx.fillStyle = "#000000";
        ctx.fillRect(-10, 8, 5, 3);
        ctx.fillRect(5, 8, 5, 3);

        ctx.restore();

        // Update telemetry text elements if present
        let speedEl = document.getElementById('liveBusSpeed');
        if (speedEl) speedEl.textContent = `${Math.round(speedMph)} mph`;

        let etaEl = document.getElementById('liveBusEta');
        if (etaEl) {
            let remainingSec = Math.max(0, Math.round((1 - t) * 600));
            let mins = Math.floor(remainingSec / 60);
            let secs = remainingSec % 60;
            etaEl.textContent = `${mins} min ${secs < 10 ? '0' : ''}${secs} sec`;
        }

        // Animate bus position slowly forward
        t += 0.0004;
        if (t > 0.95) t = 0.15; // Loop route preview

        speedMph = 26 + Math.sin(t * 50) * 4;

        requestAnimationFrame(draw);
    }

    draw();
}

// Notification Toast Helper
function showToastNotification(message) {
    let toastContainer = document.getElementById('TransitToastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'TransitToastContainer';
        toastContainer.style.cssText = 'position: fixed; bottom: 24px; right: 24px; z-index: 9999; display: flex; flex-direction: column; gap: 8px;';
        document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = 'shadow-lg rounded-3 p-3 d-flex align-items-center gap-3 fade-in';
    toast.style.cssText = 'background: #0F172A; color: #fff; border-left: 4px solid #F59E0B; min-width: 280px; font-size: 0.9rem;';
    toast.innerHTML = `<i class="bi bi-bus-front-fill text-warning fs-5"></i> <div>${message}</div>`;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.4s ease';
        setTimeout(() => toast.remove(), 400);
    }, 3200);
}

// Contact Page Depot Location Canvas Simulator
function initContactDepotMap(canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.parentElement.clientWidth || 600;
    let height = canvas.height = 350;

    window.addEventListener('resize', () => {
        width = canvas.width = canvas.parentElement.clientWidth || 600;
        height = canvas.height = 350;
    });

    let pulseRadius = 10;
    let pulseGrowing = true;

    function draw() {
        ctx.clearRect(0, 0, width, height);

        // Dark Map Grid Background
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(0, 0, width, height);

        // Grid lines
        ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
        ctx.lineWidth = 1;
        for (let x = 0; x < width; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y < height; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // Draw Arterial Roads & Expressways
        ctx.lineWidth = 18;
        ctx.strokeStyle = "#1E293B";
        ctx.lineCap = "round";

        // Main Transit Avenue
        ctx.beginPath();
        ctx.moveTo(0, height * 0.5);
        ctx.lineTo(width, height * 0.5);
        ctx.stroke();

        // 1st Avenue North-South
        ctx.beginPath();
        ctx.moveTo(width * 0.35, 0);
        ctx.lineTo(width * 0.35, height);
        ctx.stroke();

        // Depot Access Loop
        ctx.lineWidth = 10;
        ctx.strokeStyle = "#334155";
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.45, 60, 0, Math.PI * 2);
        ctx.stroke();

        // Depot Facility Marker (Center)
        let cx = width * 0.5;
        let cy = height * 0.45;

        // Pulsing Radar Ring
        ctx.beginPath();
        ctx.arc(cx, cy, pulseRadius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(245, 158, 11, 0.2)";
        ctx.fill();

        if (pulseGrowing) {
            pulseRadius += 0.3;
            if (pulseRadius > 35) pulseRadius = 12;
        }

        // Depot Pin Base
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fillStyle = "#F59E0B";
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Pin Inner Icon Dot
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#0F172A";
        ctx.fill();

        // Label Badge
        ctx.save();
        ctx.font = "bold 12px Jost, sans-serif";
        ctx.textAlign = "center";
        let labelText = "Central Operations Depot & Maintenance Hub";
        let tw = ctx.measureText(labelText).width + 16;
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.fillRect(cx - tw / 2, cy - 42, tw, 24);
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - tw / 2, cy - 42, tw, 24);
        ctx.fillStyle = "#F8FAFC";
        ctx.fillText(labelText, cx, cy - 26);
        ctx.restore();

        requestAnimationFrame(draw);
    }

    draw();
}

/**
 * Interactive Leaflet Map for District Fleet & Routes Coverage (Home 2)
 */
function initDistrictFleetMap() {
    const mapContainer = document.getElementById('districtFleetMap');
    if (!mapContainer) return;

    if (typeof L === 'undefined') {
        mapContainer.innerHTML = '<div class="d-flex align-items-center justify-content-center h-100 text-muted">Loading map telemetry...</div>';
        return;
    }

    try {
        const map = L.map('districtFleetMap', {
            center: [40.7580, -73.9855],
            zoom: 13,
            zoomControl: true,
            scrollWheelZoom: false
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19
        }).addTo(map);

        const busIcon = L.divIcon({
            className: 'custom-bus-marker',
            html: '<div style="background: linear-gradient(135deg, #F59E0B, #D97706); color:#0F172A; width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 12px rgba(0,0,0,0.4); border:2px solid #fff; font-size:16px;"><i class="bi bi-bus-front-fill"></i></div>',
            iconSize: [34, 34],
            iconAnchor: [17, 17],
            popupAnchor: [0, -18]
        });

        const stopIcon = L.divIcon({
            className: 'custom-stop-marker',
            html: '<div style="background:#0F172A; color:#F59E0B; width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 3px 8px rgba(0,0,0,0.3); border:2px solid #F59E0B; font-size:12px; font-weight:bold;"><i class="bi bi-geo-alt-fill"></i></div>',
            iconSize: [28, 28],
            iconAnchor: [14, 14],
            popupAnchor: [0, -14]
        });

        const stops = [
            { name: "Central Bus Depot Hub", lat: 40.7484, lng: -73.9857, info: "24/7 Operations Hub • Active Fleet Deployment" },
            { name: "Lincoln High School", lat: 40.7725, lng: -73.9830, info: "Route 101 Arrival: 08:05 AM (Gate A)" },
            { name: "Oakwood Elementary", lat: 40.7610, lng: -73.9680, info: "Route 204 Arrival: 08:20 AM" },
            { name: "St. Jude Academy", lat: 40.7450, lng: -73.9720, info: "Route 305 Arrival: 07:55 AM" },
            { name: "West Valley Campus", lat: 40.7780, lng: -73.9550, info: "Route 408 Arrival: 08:15 AM" },
            { name: "Maple Ave & 4th St", lat: 40.7550, lng: -73.9920, info: "Morning Boarding Stop • 07:42 AM" }
        ];

        const latlngs = stops.map(s => [s.lat, s.lng]);

        const routeLine = L.polyline(latlngs, {
            color: '#F59E0B',
            weight: 4,
            opacity: 0.85,
            dashArray: '8, 8',
            smoothFactor: 1
        }).addTo(map);

        stops.forEach((stop, idx) => {
            const isBus = (idx === 0 || idx === 1);
            const marker = L.marker([stop.lat, stop.lng], { icon: isBus ? busIcon : stopIcon }).addTo(map);
            marker.bindPopup(`
                <div style="font-family:'Hanken Grotesk',sans-serif; min-width:170px; padding:2px;">
                    <strong style="color:#0F172A; font-size:13px;">${stop.name}</strong>
                    <div style="color:#64748B; font-size:11px; margin-top:3px;">${stop.info}</div>
                    <div style="margin-top:6px;"><span style="background:#10B981; color:#fff; font-size:10px; padding:2px 6px; border-radius:4px; font-weight:bold;">LIVE TELEMETRY ON</span></div>
                </div>
            `);
        });

        map.fitBounds(routeLine.getBounds(), { padding: [30, 30] });

        // Ensure perfect layout rendering on both desktop and mobile viewports
        setTimeout(() => { map.invalidateSize(); }, 350);
        window.addEventListener('resize', () => { map.invalidateSize(); });
    } catch (err) {
        console.error("Leaflet map load error:", err);
    }
}


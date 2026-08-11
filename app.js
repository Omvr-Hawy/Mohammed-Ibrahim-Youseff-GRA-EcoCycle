// ================= MOBILE MENU =================

const menuBtn = document.getElementById("menuBtn");
const nav = document.querySelector(".navbar nav");

if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
        nav.classList.toggle("active");

        const icon = menuBtn.querySelector("i");
        if (!icon) return;

        if (nav.classList.contains("active")) {
            icon.classList.remove("bi-list");
            icon.classList.add("bi-x-lg");
        } else {
            icon.classList.remove("bi-x-lg");
            icon.classList.add("bi-list");
        }
    });

    document.querySelectorAll(".navbar nav a").forEach((link) => {
        link.addEventListener("click", () => {
            nav.classList.remove("active");

            const icon = menuBtn.querySelector("i");
            if (!icon) return;

            icon.classList.remove("bi-x-lg");
            icon.classList.add("bi-list");
        });
    });
}

// ================= LEARN MORE =================

const learnMoreBtn = document.getElementById("learnMoreBtn");

if (learnMoreBtn) {
    learnMoreBtn.addEventListener("click", () => {
        document.getElementById("features")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
}

// ================= NEWSLETTER =================

const newsletterForm = document.getElementById("newsletterForm");

if (newsletterForm) {
    newsletterForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const input = document.getElementById("newsletterEmail");
        const email = input?.value.trim() || "";

        if (!email) return;

        localStorage.setItem("graNewsletterEmail", email);
        alert("Thanks for subscribing to GRA EcoCycle!");
        newsletterForm.reset();
    });
}

// ================= SCROLL NAVBAR =================

const navbar = document.querySelector(".navbar");

if (navbar) {
    const updateNavbar = () => {
        navbar.classList.toggle("scrolled", window.scrollY > 50);
    };

    updateNavbar();
    window.addEventListener("scroll", updateNavbar, { passive: true });
}

// ================= WASTE POINTS SYSTEM =================
const wasteOptions = document.querySelectorAll('.waste-option');
const pointsValue = document.getElementById('pointsValue');
const pointsTotal = document.getElementById('pointsTotal');
const pointsProgress = document.getElementById('pointsProgress');
const pointsMessage = document.getElementById('pointsMessage');
const quantityInput = document.getElementById('wasteQuantity');
const calculatePoints = document.getElementById('calculatePoints');
const minusQty = document.getElementById('minusQty');
const plusQty = document.getElementById('plusQty');
const scoreRing = document.querySelector('.score-ring');
let selectedWaste = null;

const savedPoints = Number(localStorage.getItem('graPoints') || 0);
if (pointsValue) pointsValue.textContent = savedPoints;
if (pointsTotal) pointsTotal.textContent = `${savedPoints} total`;
if (pointsProgress) pointsProgress.style.width = `${Math.min(savedPoints / 5, 100)}%`;

wasteOptions.forEach(option => {
    option.addEventListener('click', () => {
        wasteOptions.forEach(item => item.classList.remove('selected'));
        option.classList.add('selected');
        selectedWaste = {
            type: option.dataset.type,
            points: Number(option.dataset.points)
        };
        if (pointsMessage) pointsMessage.textContent = `${selectedWaste.type} selected. Choose quantity.`;
    });
});

minusQty?.addEventListener('click', () => {
    quantityInput.value = Math.max(1, Number(quantityInput.value || 1) - 1);
});
plusQty?.addEventListener('click', () => {
    quantityInput.value = Math.min(50, Number(quantityInput.value || 1) + 1);
});

calculatePoints?.addEventListener('click', () => {
    if (!selectedWaste) {
        if (pointsMessage) pointsMessage.textContent = 'Please select a waste type first.';
        return;
    }
    const quantity = Math.min(50, Math.max(1, Number(quantityInput.value || 1)));
    const earned = selectedWaste.points * quantity;
    const current = Number(localStorage.getItem('graPoints') || 0);
    const total = current + earned;
    localStorage.setItem('graPoints', total);
    localStorage.setItem('graLastWaste', selectedWaste.type);
    localStorage.setItem('graLastEarned', earned);
    if (pointsValue) pointsValue.textContent = earned;
    if (pointsTotal) pointsTotal.textContent = `${total} total`;
    if (pointsProgress) pointsProgress.style.width = `${Math.min(total / 5, 100)}%`;
    if (pointsMessage) pointsMessage.textContent = `Great! You earned +${earned} GRA Points.`;
    if (scoreRing) scoreRing.style.background = `conic-gradient(var(--green-main) ${Math.min(earned / 100 * 360, 360)}deg, rgba(124,255,0,.14) 0deg)`;
});

// ================= LIVE MAP =================
const mapElement = document.getElementById('map');
const mapStatus = document.getElementById('mapStatus');
let mapInstance;
let userMarker;
const collectionPoints = [
    {name:'Zamalek Collection Point', lat:30.0626, lng:31.2197, types:['plastic','paper','metal']},
    {name:'Maadi Green Point', lat:29.9602, lng:31.2569, types:['plastic','paper','organic']},
    {name:'Nasr City Recycling Hub', lat:30.0511, lng:31.3656, types:['metal','plastic','paper']},
    {name:'Heliopolis Eco Station', lat:30.0910, lng:31.3256, types:['plastic','metal','organic']},
    {name:'New Cairo Green Hub', lat:30.0300, lng:31.4700, types:['paper','metal','organic']}
];

if (mapElement && window.L) {
    mapInstance = L.map('map', {zoomControl:false}).setView([30.0444,31.2357], 11);
    L.control.zoom({position:'bottomright'}).addTo(mapInstance);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstance);

    collectionPoints.forEach(point => {
        const icon = L.divIcon({className:'custom-pin-wrap', html:'<div class="map-pin"></div>', iconSize:[18,18], iconAnchor:[9,18]});
        L.marker([point.lat,point.lng], {icon})
            .addTo(mapInstance)
            .bindPopup(`<strong>${point.name}</strong><br>Accepts: ${point.types.join(', ')}`);
    });
}

function setMapStatus(message) {
    if (mapStatus) mapStatus.querySelector('span').textContent = message;
}

function nearestPoint(lat,lng) {
    return collectionPoints
        .map(p => ({...p, distance: Math.hypot(p.lat-lat, p.lng-lng)}))
        .sort((a,b) => a.distance-b.distance)[0];
}

function locateUser() {
    if (!navigator.geolocation) {
        setMapStatus('Geolocation is not supported by this browser.');
        return;
    }
    setMapStatus('Finding your location...');
    navigator.geolocation.getCurrentPosition(position => {
        const {latitude, longitude} = position.coords;
        if (!mapInstance) return;
        mapInstance.setView([latitude,longitude], 14);
        if (userMarker) userMarker.remove();
        userMarker = L.circleMarker([latitude,longitude], {
            radius:8, color:'#06100B', weight:3, fillColor:'#56CCF2', fillOpacity:1
        }).addTo(mapInstance).bindPopup('You are here').openPopup();
        const nearest = nearestPoint(latitude,longitude);
        setMapStatus(`Nearest collection point: ${nearest.name}`);
    }, () => {
        setMapStatus('Location permission was denied. Showing Cairo collection points.');
    }, {enableHighAccuracy:true, timeout:10000});
}

document.querySelector('.map-btn')?.addEventListener('click', locateUser);

// When the user chooses waste, show suitable points in the map.
wasteOptions.forEach(option => option.addEventListener('click', () => {
    if (!mapInstance || !selectedWaste) return;
    collectionPoints.forEach(point => {
        if (point.types.includes(selectedWaste.type)) {
            // open suitable point markers only when user interacts with the map
        }
    });
    setMapStatus(`${selectedWaste.type} selected. Press Open Map to find your nearest suitable point.`);
}));

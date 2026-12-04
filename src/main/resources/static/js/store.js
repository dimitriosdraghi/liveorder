// ============================================================
// LiveOrder — σελίδα καταστήματος
// 1. Φέρνει όλες τις παραγγελίες (GET /orders)
// 2. Κουμπί «επόμενο βήμα» σε κάθε παραγγελία (PATCH /orders/{id}/status)
// 3. Ακούει ζωντανά νέες παραγγελίες και αλλαγές (WebSocket /topic/store/orders)
// 4. Toast + ήχος όταν έρχεται νέα παραγγελία
// ============================================================

// ---------- Στοιχεία της σελίδας ----------
const ordersElement = document.getElementById("orders");
const countersElement = document.getElementById("counters");
const soundButton = document.getElementById("sound-button");

// ---------- Δεδομένα ----------
let orders = [];          // όλες οι παραγγελίες, η πιο καινούργια πρώτη
let flashOrderId = null;  // ποια παραγγελία να «αναβοσβήσει» (η τελευταία νέα)
let soundOn = false;

// ============================================================
// 1. Φόρτωση παραγγελιών
// ============================================================
async function loadOrders() {
    try {
        const response = await fetch("/orders");
        orders = await response.json();
        renderOrders();
    } catch (error) {
        ordersElement.textContent = "Δεν φορτώθηκαν οι παραγγελίες. Τρέχει ο server; 🤔";
    }
}

function renderOrders() {
    renderCounters();
    ordersElement.textContent = "";

    if (orders.length === 0) {
        ordersElement.append(makeElement("p", "empty-orders", "Καμία παραγγελία ακόμα. Περιμένουμε... 👀"));
        return;
    }

    for (const order of orders) {
        ordersElement.append(createOrderCard(order));
    }
}

function createOrderCard(order) {
    const info = STATUS_INFO[order.status];

    const card = makeElement("div", "order-card");
    card.classList.add(info.cssClass);
    if (order.id === flashOrderId) {
        card.classList.add("flash");
    }

    // Πάνω γραμμή: #id, ώρα, badge κατάστασης
    const top = makeElement("div", "order-top");
    const left = makeElement("div");
    left.append(
        makeElement("span", "order-id", "#" + order.id.slice(-6) + " "),
        makeElement("span", "order-time", formatTime(order.createdAt))
    );
    const badge = makeElement("span", "badge", info.emoji + " " + info.label);
    badge.classList.add(info.cssClass);
    top.append(left, badge);

    // Πελάτης και διεύθυνση
    const customer = makeElement("p", "order-customer", "👤 " + order.customerName);
    const address = makeElement("p", "order-address", "📍 " + order.address);

    // Τα πιάτα
    const itemsList = makeElement("ul", "order-items");
    for (const line of order.items) {
        itemsList.append(makeElement("li", null, line.quantity + " × " + line.name));
    }

    const total = makeElement("div", "order-total", "Σύνολο: " + formatPrice(order.total));

    card.append(top, customer, address, itemsList, total);

    // Κουμπί «επόμενο βήμα» (όχι αν έχει ήδη παραδοθεί)
    const next = nextStatus(order.status);
    if (next !== null) {
        const button = makeElement("button", "btn", "→ " + STATUS_INFO[next].emoji + " " + STATUS_INFO[next].label);
        button.addEventListener("click", function () {
            button.disabled = true;
            changeStatus(order.id, next);
        });
        card.append(button);
    }

    return card;
}

function renderCounters() {
    countersElement.textContent = "";
    for (const status of STATUSES) {
        let count = 0;
        for (const order of orders) {
            if (order.status === status) {
                count = count + 1;
            }
        }
        const info = STATUS_INFO[status];
        countersElement.append(makeElement("div", "counter", info.emoji + " " + info.label + ": " + count));
    }
}

// NEW → PREPARING → ON_THE_WAY → DELIVERED → (τίποτα)
function nextStatus(status) {
    const position = STATUSES.indexOf(status);
    if (position === STATUSES.length - 1) {
        return null;
    }
    return STATUSES[position + 1];
}

// "2026-12-04T18:20:00Z" → "20:20"
function formatTime(createdAt) {
    return new Date(createdAt).toLocaleTimeString("el-GR", { hour: "2-digit", minute: "2-digit", hour12: false });
}

// ============================================================
// 2. Αλλαγή κατάστασης
// ============================================================
async function changeStatus(orderId, status) {
    try {
        const response = await fetch("/orders/" + orderId + "/status", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: status })
        });
        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }
        const updated = await response.json();
        saveOrder(updated);
    } catch (error) {
        showToast("⚠️ Η αλλαγή απέτυχε, δοκίμασε ξανά.");
        renderOrders();
    }
}

// Βάζει την παραγγελία στη λίστα: αντικαθιστά την παλιά ή την προσθέτει πρώτη.
// Επιστρέφει true αν ήταν καινούργια.
function saveOrder(order) {
    let found = false;
    let position = 0;
    for (const existing of orders) {
        if (existing.id === order.id) {
            orders[position] = order;
            found = true;
        }
        position = position + 1;
    }
    if (!found) {
        orders.unshift(order);   // στην αρχή της λίστας
    }
    renderOrders();
    return !found;
}

// ============================================================
// 3. WebSocket: συνδρομή στο /topic/store/orders
// ============================================================
function connectToStore() {
    const client = new StompJs.Client({ brokerURL: webSocketUrl() });

    client.onConnect = function () {
        setLive(true);
        client.subscribe("/topic/store/orders", function (message) {
            const order = JSON.parse(message.body);
            const isNew = saveOrder(order);
            if (isNew) {
                flashOrderId = order.id;
                renderOrders();
                showToast("🔔 Νέα παραγγελία από " + order.customerName + "!");
                playSound();
                setTimeout(function () {
                    flashOrderId = null;   // να μην ξαναναβοσβήνει σε κάθε αλλαγή
                }, 2000);
            }
        });
        loadOrders();   // συγχρονισμός, σε περίπτωση παραγγελιών όσο έλειπε η σύνδεση
    };

    client.onWebSocketClose = function () {
        setLive(false);
    };

    client.activate();
}

// ============================================================
// 4. Ήχος «ντιν-ντον» (χωρίς αρχείο ήχου)
// ============================================================
let audioContext = null;

function playSound() {
    if (!soundOn || audioContext === null) {
        return;
    }
    playTone(880, 0);
    playTone(1320, 0.18);
}

function playTone(frequency, delay) {
    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();
    oscillator.frequency.value = frequency;
    volume.gain.value = 0.15;
    oscillator.connect(volume);
    volume.connect(audioContext.destination);
    const start = audioContext.currentTime + delay;
    oscillator.start(start);
    oscillator.stop(start + 0.15);
}

// Οι browsers δεν επιτρέπουν ήχο πριν από κάποιο κλικ του χρήστη
soundButton.addEventListener("click", function () {
    soundOn = !soundOn;
    if (soundOn) {
        if (audioContext === null) {
            audioContext = new AudioContext();
        }
        soundButton.textContent = "🔊 Ήχος on";
        playSound();
    } else {
        soundButton.textContent = "🔇 Ήχος off";
    }
});

// ============================================================
// Ξεκίνημα
// ============================================================
loadOrders();
connectToStore();
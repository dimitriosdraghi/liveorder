// ============================================================
// LiveOrder — σελίδα πελάτη
// 1. Φέρνει το μενού (GET /menu) και φτιάχνει κάρτες
// 2. Καλάθι με +/− και αυτόματο σύνολο
// 3. Στέλνει την παραγγελία (POST /orders)
// 4. Ακούει ζωντανά την κατάστασή της (WebSocket /topic/orders/{id})
// ============================================================

// ---------- Στοιχεία της σελίδας ----------
const menuElement = document.getElementById("menu");
const cartItemsElement = document.getElementById("cart-items");
const cartCountElement = document.getElementById("cart-count");
const totalElement = document.getElementById("total");
const nameInput = document.getElementById("customer-name");
const addressInput = document.getElementById("address");
const orderButton = document.getElementById("order-button");
const messageElement = document.getElementById("message");

const orderingSection = document.getElementById("ordering");
const trackingSection = document.getElementById("tracking");
const orderIdElement = document.getElementById("order-id");
const trackingNameElement = document.getElementById("tracking-name");
const statusEmojiElement = document.getElementById("status-emoji");
const statusMessageElement = document.getElementById("status-message");
const trackingItemsElement = document.getElementById("tracking-items");
const trackingTotalElement = document.getElementById("tracking-total");
const newOrderButton = document.getElementById("new-order-button");

// ---------- Δεδομένα ----------
let menu = [];   // πιάτα από το backend, το καθένα με επιπλέον πεδίο quantity

// ============================================================
// 1. Μενού
// ============================================================
async function loadMenu() {
    try {
        const response = await fetch("/menu");
        menu = await response.json();
        for (const item of menu) {
            item.quantity = 0;
        }
        renderMenu();
        renderCart();
    } catch (error) {
        menuElement.textContent = "Δεν φορτώθηκε το μενού. Τρέχει ο server; 🤔";
    }
}

function renderMenu() {
    menuElement.textContent = "";   // άδειασμα πριν το ξαναχτίσιμο

    for (const item of menu) {
        const card = makeElement("div", "card");
        if (item.quantity > 0) {
            card.classList.add("selected");
        }

        const emoji = makeElement("div", "card-emoji", emojiFor(item.name));
        const name = makeElement("h3", "card-name", item.name);
        const description = makeElement("p", "card-description", item.description);
        const price = makeElement("div", "card-price", formatPrice(item.price));

        const controls = makeElement("div", "qty-controls");
        const minusButton = makeElement("button", "qty-btn", "−");
        const quantity = makeElement("span", "qty", item.quantity);
        const plusButton = makeElement("button", "qty-btn", "+");

        minusButton.addEventListener("click", function () {
            changeQuantity(item, -1);
        });
        plusButton.addEventListener("click", function () {
            changeQuantity(item, 1);
        });

        controls.append(minusButton, quantity, plusButton);
        card.append(emoji, name, description, price, controls);
        menuElement.append(card);
    }
}

function changeQuantity(item, change) {
    const newQuantity = item.quantity + change;
    if (newQuantity < 0 || newQuantity > 20) {   // το backend δέχεται 1 έως 20
        return;
    }
    item.quantity = newQuantity;
    renderMenu();
    renderCart();
}

// ============================================================
// 2. Καλάθι
// ============================================================
function renderCart() {
    cartItemsElement.textContent = "";
    let total = 0;
    let count = 0;

    for (const item of menu) {
        if (item.quantity > 0) {
            const lineTotal = item.price * item.quantity;
            total = total + lineTotal;
            count = count + item.quantity;

            const line = makeElement("li", "cart-line");
            line.append(
                makeElement("span", null, item.quantity + " × " + item.name),
                makeElement("span", null, formatPrice(lineTotal))
            );
            cartItemsElement.append(line);
        }
    }

    if (count === 0) {
        cartItemsElement.append(makeElement("li", "cart-empty", "Το καλάθι είναι άδειο"));
    }

    totalElement.textContent = formatPrice(total);
    cartCountElement.textContent = count;
    orderButton.disabled = count === 0;
}

// ============================================================
// 3. Αποστολή παραγγελίας
// ============================================================
async function placeOrder() {
    const customerName = nameInput.value.trim();
    const address = addressInput.value.trim();

    if (customerName === "" || address === "") {
        messageElement.textContent = "Συμπλήρωσε όνομα και διεύθυνση 🙂";
        return;
    }

    const items = [];
    for (const item of menu) {
        if (item.quantity > 0) {
            items.push({ menuItemId: item.id, quantity: item.quantity });
        }
    }

    messageElement.textContent = "";
    orderButton.disabled = true;

    try {
        const response = await fetch("/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ customerName: customerName, address: address, items: items })
        });
        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }
        const order = await response.json();
        showTracking(order);
    } catch (error) {
        messageElement.textContent = "Κάτι πήγε στραβά, δοκίμασε ξανά.";
        orderButton.disabled = false;
    }
}

// ============================================================
// 4. Παρακολούθηση παραγγελίας
// ============================================================
function showTracking(order) {
    orderingSection.classList.add("hidden");
    trackingSection.classList.remove("hidden");

    orderIdElement.textContent = "#" + order.id.slice(-6);
    trackingNameElement.textContent = order.customerName;

    trackingItemsElement.textContent = "";
    for (const line of order.items) {
        trackingItemsElement.append(makeElement("li", null, line.quantity + " × " + line.name));
    }
    trackingTotalElement.textContent = formatPrice(order.total);

    updateStatus(order.status);
    connectToOrder(order.id);
}

function updateStatus(status) {
    const info = STATUS_INFO[status];
    statusEmojiElement.textContent = info.emoji;
    statusMessageElement.textContent = info.message;

    // Ο stepper: τα προηγούμενα βήματα «done», το τωρινό «current»
    const currentPosition = STATUSES.indexOf(status);
    let position = 0;
    for (const s of STATUSES) {
        const step = document.getElementById("step-" + s);
        step.classList.remove("done", "current");
        if (position < currentPosition || status === "DELIVERED") {
            step.classList.add("done");
        } else if (position === currentPosition) {
            step.classList.add("current");
        }
        position = position + 1;
    }

    if (status === "DELIVERED") {
        statusEmojiElement.classList.add("celebrate");
    }
}

// ============================================================
// 5. WebSocket: συνδρομή στο /topic/orders/{id}
// ============================================================
function connectToOrder(orderId) {
    const client = new StompJs.Client({ brokerURL: webSocketUrl() });

    client.onConnect = function () {
        setLive(true);
        client.subscribe("/topic/orders/" + orderId, function (message) {
            const order = JSON.parse(message.body);
            updateStatus(order.status);
            showToast(STATUS_INFO[order.status].emoji + " " + STATUS_INFO[order.status].label);
        });
        refreshOrder(orderId);   // συγχρονισμός, σε περίπτωση αλλαγής όσο έλειπε η σύνδεση
    };

    client.onWebSocketClose = function () {
        setLive(false);
    };

    client.activate();
}

async function refreshOrder(orderId) {
    const response = await fetch("/orders/" + orderId);
    if (response.ok) {
        const order = await response.json();
        updateStatus(order.status);
    }
}

// ============================================================
// Ξεκίνημα
// ============================================================
orderButton.addEventListener("click", placeOrder);
newOrderButton.addEventListener("click", function () {
    location.reload();
});

loadMenu();
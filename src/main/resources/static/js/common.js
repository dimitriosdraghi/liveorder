// ============================================================
// LiveOrder — κοινά εργαλεία για customer.js και store.js
// ============================================================

// Οι 4 καταστάσεις, με τη σειρά (ίδιες με το enum OrderStatus στη Java)
const STATUSES = ["NEW", "PREPARING", "ON_THE_WAY", "DELIVERED"];

// Για κάθε κατάσταση: τι γράφουμε, ποιο emoji, ποιο μήνυμα, ποια κλάση CSS
const STATUS_INFO = {
    NEW:        { label: "Ελήφθη",      emoji: "🧾", message: "Το κατάστημα πήρε την παραγγελία σου!", cssClass: "new" },
    PREPARING:  { label: "Ετοιμάζεται", emoji: "👨‍🍳", message: "Η παραγγελία σου ετοιμάζεται...",       cssClass: "preparing" },
    ON_THE_WAY: { label: "Στον δρόμο",  emoji: "🛵", message: "Ο διανομέας έρχεται!",                  cssClass: "on-the-way" },
    DELIVERED:  { label: "Παραδόθηκε",  emoji: "🎉", message: "Καλή όρεξη!",                           cssClass: "delivered" }
};

// Φτιάχνει ένα καινούργιο στοιχείο με κλάση και κείμενο, σε μία γραμμή
function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) {
        element.classList.add(className);
    }
    if (text !== undefined) {
        element.textContent = text;
    }
    return element;
}

// 3.8 → "3.80 €"
function formatPrice(value) {
    return Number(value).toFixed(2) + " €";
}

// Διαλέγει emoji από το όνομα του πιάτου
function emojiFor(name) {
    const lower = name.toLowerCase();
    if (lower.includes("σουβλάκι")) return "🍢";
    if (lower.includes("γύρος")) return "🌯";
    if (lower.includes("πατάτες")) return "🍟";
    if (lower.includes("σαλάτα")) return "🥗";
    if (lower.includes("τζατζίκι") || lower.includes("τυροκαυτερή")) return "🥣";
    if (lower.includes("cola")) return "🥤";
    return "🍽️";
}

// Η διεύθυνση του WebSocket μouς (το /ws από το WebSocketConfig)
function webSocketUrl() {
    return "ws://" + location.host + "/ws";
}

// Ανάβει / σβήνει την ένδειξη «Live» πάνω δεξιά
function setLive(isLive) {
    const liveElement = document.getElementById("live");
    if (isLive) {
        liveElement.textContent = "🟢 Live";
        liveElement.classList.add("on");
    } else {
        liveElement.textContent = "⚪ Offline";
        liveElement.classList.remove("on");
    }
}

// Δείχνει ένα μήνυμα κάτω δεξιά για 3 δευτερόλεπτα
function showToast(text) {
    const toast = document.getElementById("toast");
    toast.textContent = text;
    toast.classList.add("show");
    setTimeout(function () {
        toast.classList.remove("show");
    }, 3000);
}
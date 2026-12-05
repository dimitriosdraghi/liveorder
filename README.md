# 🛵 LiveOrder

A real-time order tracking app — a small food-delivery system in the spirit of efood.
Customers place orders from one page, the store sees them **instantly** on another, and every status change
(**NEW → PREPARING → ON_THE_WAY → DELIVERED**) appears live on the customer's screen — no page refresh.

![LiveOrder demo: store on the left, customer on the right](docs/demo.gif)

## Features

- **Menu** loaded from MongoDB and cached in **Redis** (10-minute TTL, evicted when a price changes)
- **Orders** with validation; prices and totals are calculated **on the server** with `BigDecimal`
- **Live updates** with **WebSocket + STOMP**: the store listens to all orders, each customer only to their own
- **Global error handling**: consistent JSON errors with `400` / `404`
- **Two pages** in plain HTML, CSS and JavaScript: one for the customer, one for the store
  (menu cards, cart with live total, animated status stepper, toast + sound for new orders, live indicator)

## Tech stack

| Layer | Technologies |
|---|---|
| Backend | Java 21, Spring Boot 4.1 (Web MVC, Data MongoDB, Validation, WebSocket, Cache) |
| Database | MongoDB 8 |
| Cache | Redis |
| Real-time | WebSocket, STOMP, Spring simple broker, StompJs |
| Frontend | HTML, CSS, JavaScript (no framework) |
| Tools | Maven, Docker, Docker Compose, Postman, MongoDB Compass, Git |

## Architecture

```
Browser (customer.html / store.html)
   │  HTTP (fetch)                                  ▲  WebSocket /ws (STOMP)
   ▼                                                │  /topic/store/orders · /topic/orders/{id}
Controller ──► Service ──► Repository ──► MongoDB
                  ├──► Redis cache (menu)
                  └──► SimpMessagingTemplate ──► broker ──► browsers
```

- **Controllers** handle HTTP and validation, **services** hold the business logic, **repositories** talk to MongoDB.
- Requests and responses are **DTOs** (Java records); entities never leave the service layer.
- An order is one MongoDB **document** with its items **embedded**, keeping a snapshot of each item's name and price.

## API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/menu` | All menu items (served from the Redis cache) |
| `PATCH` | `/menu/{id}/price` | Change a price and evict the menu cache |
| `POST` | `/orders` | Place an order (`201 Created`), notifies the store |
| `GET` | `/orders` | All orders, newest first |
| `GET` | `/orders/{id}` | One order |
| `PATCH` | `/orders/{id}/status` | Change status, notifies the customer and the store |

| WebSocket topic | Who listens | What arrives |
|---|---|---|
| `/topic/store/orders` | Store page | Every new order and every status change |
| `/topic/orders/{id}` | The customer of that order | Status changes of that order only |

Example request — `POST /orders`:

```json
{
  "customerName": "Nikos",
  "address": "Tsimiski 10, Thessaloniki",
  "items": [
    { "menuItemId": "<menu item id>", "quantity": 2 }
  ]
}
```

## How to run

### Option 1: Docker Compose (only Docker needed)

```bash
git clone https://github.com/dimitriosdraghi/liveorder.git
cd liveorder
docker compose up --build
```

This starts MongoDB, Redis and the app. The first build takes a few minutes.

### Option 2: Run locally (Java 21 + Docker)

```bash
docker run -d --name liveorder-mongo -p 27017:27017 mongo:8
docker run -d --name liveorder-redis -p 6379:6379 redis:8
./mvnw spring-boot:run
```

### Then

Open **http://localhost:8080** and put two browser windows side by side:

- `http://localhost:8080/store.html` — the store (click 🔇 to turn the sound on)
- `http://localhost:8080/customer.html` — the customer

Place an order as the customer and move it forward from the store page.
The menu (5 dishes) is created automatically on first startup.

## Screenshots

| Customer: menu and cart | Customer: live tracking |
|---|---|
| ![Menu and cart](docs/customer-menu.png) | ![Order tracking](docs/customer-tracking.png) |

| Store: incoming orders | Home |
|---|---|
| ![Store](docs/store.png) | ![Home](docs/home.png) |

## Project structure

```
src/main/java/com/alexandros/liveorder
├── config        WebSocketConfig, CacheConfig, MenuDataLoader
├── controller    MenuController, OrderController
├── dto           request / response records
├── exception     NotFoundException, GlobalExceptionHandler
├── model         MenuItem, Order, OrderItem, OrderStatus
├── repository    MenuItemRepository, OrderRepository
└── service       MenuService, OrderService
src/main/resources/static
├── index.html, customer.html, store.html
├── css/style.css
└── js/common.js, customer.js, store.js
```

## Next steps

- Authentication and roles (customer / store) with Spring Security and JWT
- Unit tests for the services with JUnit and Mockito
- An external message broker (e.g. RabbitMQ) so the app can run on more than one instance
- The same frontend rebuilt in Vue

## Author

**Alexandros Draghici** · [GitHub](https://github.com/dimitriosdraghi) · [LinkedIn](https://www.linkedin.com/in/dimitrios-ntragkitsi-810886399/)
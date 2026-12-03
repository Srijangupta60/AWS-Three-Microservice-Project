# MEDICAP — Three-Microservice Application

MEDICAP is a learning-focused microservices project demonstrating how to build a customer-facing application using three independent backend microservices and one shared React frontend.

The project is developed step by step, with an emphasis on reproducible setup, clear architecture, and practical DevOps learning.

**Project status:** Backend foundation and customer-facing login/dashboard are implemented. Shopping cart frontend integration and subsequent containerization and deployment stages are in progress or planned.

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Implementation Status](#implementation-status)
- [Repository Structure](#repository-structure)
- [Microservice Responsibilities](#microservice-responsibilities)
- [API Endpoints](#api-endpoints)
- [Application Workflows](#application-workflows)
- [Local Setup](#local-setup)
- [Environment Configuration](#environment-configuration)
- [Current Limitations](#current-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)

## Project Overview

MEDICAP is an online medicine platform where customers can:

- Register and log in.
- Browse available medicines.
- Add medicines to a shopping cart.
- Complete a simulated payment.
- View their payment history.
- Download PDF payment receipts.

The project also demonstrates:

- Independent backend microservices.
- REST API communication.
- JWT-based authentication and authorization.
- Frontend-to-backend integration.
- Inter-service communication.
- Docker containerization (planned).
- Kubernetes deployment (planned).
- Istio service mesh (planned).
- CI/CD automation (planned).

## Architecture

MEDICAP follows this architecture:

**Three independent backend microservices + one shared React frontend.**

| Component | Responsibility | Port |
|---|---|---:|
| Auth Service | Registration, login, JWT authentication | 5001 |
| Medicine Service | Medicine catalog and shopping cart | 5002 |
| Payment Service | Dummy payments, payment history, PDF receipts | 5003 |
| React Frontend | Shared customer interface | 5173 or 5174 |

The React frontend communicates with the three backend services through their APIs.

### Why one shared frontend?

Microservices do not require one frontend per backend service.

MEDICAP has one customer-facing application, so we use a shared React frontend. Each backend service independently manages its own business responsibilities and APIs.

This keeps the user experience consistent while allowing backend services to be developed and deployed independently.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Authentication | JSON Web Tokens, bcrypt |
| Communication | REST APIs, HTTP |
| PDF generation | PDFKit |
| Development | npm, Git |
| Containerization | Docker — planned |
| Orchestration | Kubernetes — planned |
| Service mesh | Istio — planned |
| CI/CD | Planned |

## Implementation Status

### 1. Auth Service

Location: `services/auth-service/`

Implemented:

- Customer registration.
- Customer login.
- Password hashing using bcrypt.
- JWT generation.
- JWT authentication middleware.
- Customer role authorization.
- Admin account initialization.
- Admin-only dashboard endpoint.
- Customer profile endpoint.
- Customer profile response excludes password hashes.

### 2. Medicine Service

Location: `services/medicine-service/`

Implemented:

- Medicine catalog.
- Retrieve medicine by ID.
- Add medicine to cart.
- View cart.
- Calculate cart total.
- Update cart quantities.
- Remove individual cart items.
- Clear cart.
- JWT verification for protected cart operations.
- Customer role authorization.

Current sample catalog:

| Medicine | Price | Stock | Category |
|---|---:|---:|---|
| Paracetamol | ₹30 | 100 | Pain Relief |
| Cetirizine | ₹45 | 80 | Allergy |
| Vitamin C | ₹120 | 60 | Supplements |
| Antacid | ₹55 | 75 | Digestive Health |

The current cart implementation allows a maximum of five units per medicine.

### 3. Payment Service

Location: `services/payment-service/`

Implemented:

- Retrieve the customer's cart from Medicine Service.
- Retrieve customer details from Auth Service.
- Calculate order totals.
- Process simulated/dummy payments.
- Generate order and transaction IDs.
- Maintain customer-specific payment history.
- Automatically request cart clearing after successful payment.
- Generate downloadable PDF receipts using PDFKit.
- Use the original MEDICAP logo in receipts.

PDF receipts contain:

- Customer details.
- Order ID and transaction ID.
- Date and time.
- Payment method and status.
- Purchased item names.
- Quantities and unit prices.
- Total amount.

**Important:** This project uses simulated payments. It does not process real money or integrate a real payment gateway.

### 4. Shared React Frontend

Location: `frontend/`

Implemented:

- MEDICAP-branded login screen.
- Customer registration screen.
- Login integration with Auth Service.
- JWT storage in browser local storage.
- Customer information storage.
- Dashboard rendering after successful login.
- Customer welcome message.
- Logout functionality.
- Medicine catalog integration with Medicine Service.
- Responsive medicine cards.
- Original MEDICAP logo and application branding.

The Add to Cart button is currently a placeholder. Frontend cart integration is the next implementation stage.

## Repository Structure

The project is organized around three backend services and one frontend:

```text
AWS-Three-Microservice-Project/
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   │   └── medicap-logo.png
│   │   ├── components/
│   │   │   └── Dashboard.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── services/
│   ├── auth-service/
│   │   └── src/
│   │       ├── config/
│   │       ├── controllers/
│   │       ├── middleware/
│   │       ├── routes/
│   │       └── server.js
│   │
│   ├── medicine-service/
│   │   └── src/
│   │       ├── config/
│   │       ├── controllers/
│   │       ├── middleware/
│   │       ├── routes/
│   │       └── server.js
│   │
│   └── payment-service/
│       ├── assets/
│       │   └── medicap-logo.png
│       └── src/
│           ├── config/
│           ├── controllers/
│           ├── middleware/
│           ├── routes/
│           └── server.js
│
└── README.md
```

This is a high-level guide. Consult the repository for the exact current file tree as development continues.

## Microservice Responsibilities

### Auth Service

Owns customer identity, registration, login, and JWT issuance.

### Medicine Service

Owns medicine catalog information and shopping cart operations.

### Payment Service

Owns simulated payment processing, transaction history, and receipt generation.

### Frontend

Provides one customer interface and communicates with the three backend APIs.

## API Endpoints

### Auth Service — Port 5001

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register customer |
| POST | `/api/auth/login` | Customer login |
| GET | `/api/auth/profile` | Retrieve customer profile |
| GET | `/api/auth/admin/dashboard` | Admin dashboard |

### Medicine Service — Port 5002

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/medicines` | List medicines |
| GET | `/api/medicines/:id` | Get medicine details |
| POST | `/api/cart` | Add to cart |
| GET | `/api/cart` | View cart |
| GET | `/api/cart/total` | Get cart total |
| PUT | `/api/cart/:medicineId` | Update cart item |
| DELETE | `/api/cart/:medicineId` | Remove cart item |
| DELETE | `/api/cart` | Clear cart |

### Payment Service — Port 5003

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/payments` | Process dummy payment |
| GET | `/api/payments` | Retrieve payment history |
| GET | `/api/payments/:transactionId/receipt` | Download PDF receipt |

Protected requests use:

```http
Authorization: Bearer <JWT>
```

## Application Workflows

### Customer Login

1. Customer enters email and password in React.
2. Frontend sends a login request to Auth Service.
3. Auth Service verifies credentials.
4. Auth Service returns a JWT and customer details.
5. Frontend stores the token and user information.
6. Customer Dashboard becomes visible.
7. The frontend sends the JWT with protected API requests.

### Payment Workflow

1. Customer selects medicines.
2. Frontend sends cart requests to Medicine Service.
3. Payment Service retrieves the authenticated customer's profile from Auth Service.
4. Payment Service retrieves the cart from Medicine Service.
5. Payment Service calculates the amount.
6. A dummy payment is recorded.
7. A PDF receipt is generated.
8. Medicine Service is asked to clear the cart.

## Local Setup

### Prerequisites

Install:

- Git
- Node.js (Node.js 20 or newer recommended)
- npm
- VS Code or another code editor

The current development version uses in-memory data stores, so a separate database is not required yet.

### 1. Clone the repository

```bash
git clone https://github.com/Srijangupta60/AWS-Three-Microservice-Project.git

cd AWS-Three-Microservice-Project
```

### 2. Install dependencies

Install each application's dependencies:

```bash
cd services/auth-service
npm install
```

```bash
cd services/medicine-service
npm install
```

```bash
cd services/payment-service
npm install
```

```bash
cd frontend
npm install
```

### 3. Configure environment variables

Create the required local `.env` files for the backend services.

Services that issue or verify JWTs must use the same JWT signing secret.

Do not commit:

- `.env` files.
- Passwords.
- JWT secrets.
- API keys.
- Other sensitive credentials.

An `.env.example` file with safe placeholder values will be added as configuration is finalized.

### 4. Start Auth Service

In Terminal 1:

```bash
cd services/auth-service
npm start
```

Expected port: `5001`.

### 5. Start Medicine Service

In Terminal 2:

```bash
cd services/medicine-service
npm run dev
```

Expected port: `5002`.

### 6. Start Payment Service

In Terminal 3:

```bash
cd services/payment-service
npm run dev
```

Expected port: `5003`.

### 7. Start React Frontend

In Terminal 4:

```bash
cd frontend
npm run dev
```

Open the local URL printed by Vite.

For the current development setup, this has been `http://localhost:5174/`. If the default port is available, Vite may use `http://localhost:5173/` instead.

Keep all four development servers running while testing the application.

### 8. Test the application

1. Open the frontend.
2. Register a customer account.
3. Log in.
4. Confirm that the customer Dashboard appears.
5. Confirm that the medicine catalog is displayed.

Additional end-to-end cart and payment testing instructions will be added as the frontend workflow is completed.

## Environment and Security Notes

- JWT signing and verification secrets must match between relevant backend services.
- Customer passwords are hashed using bcrypt.
- Never store plaintext passwords.
- The current frontend stores JWTs in local storage for learning purposes. This is not a universal production security recommendation.
- Never commit environment files or credentials.
- Payments are simulated, not real.
- Current service URLs are configured for local development.

## Current Limitations

The project is still under development.

- Customer accounts are stored in memory.
- Medicine and cart data are stored in memory.
- Payment history is stored in memory.
- Restarting services can reset their in-memory data.
- No real payment gateway is integrated.
- Frontend cart and checkout workflows are not complete.
- Docker, Kubernetes, Istio, and CI/CD have not yet been implemented.

These limitations will be updated as the project evolves.

## Roadmap

### Application development

- [x] Create Auth Service.
- [x] Implement customer registration and login.
- [x] Implement JWT authentication.
- [x] Create Medicine Service.
- [x] Implement medicine catalog APIs.
- [x] Implement cart APIs.
- [x] Create Payment Service.
- [x] Implement dummy payment processing.
- [x] Implement payment history.
- [x] Generate branded PDF receipts.
- [x] Create shared React frontend.
- [x] Connect login and registration to Auth Service.
- [x] Display customer Dashboard.
- [x] Connect medicine catalog to frontend.
- [ ] Connect Add to Cart functionality.
- [ ] Implement frontend cart view.
- [ ] Implement checkout and payment flow.
- [ ] Display payment history.
- [ ] Add PDF receipt download to frontend.

### DevOps and deployment

- [ ] Create Dockerfile for Auth Service.
- [ ] Create Dockerfile for Medicine Service.
- [ ] Create Dockerfile for Payment Service.
- [ ] Create Dockerfile for shared React frontend.
- [ ] Build and test Docker images.
- [ ] Run the containers together locally.
- [ ] Add Kubernetes manifests.
- [ ] Deploy the application to Kubernetes.
- [ ] Introduce Istio service mesh.
- [ ] Configure service-to-service traffic and security.
- [ ] Implement CI/CD pipelines.
- [ ] Document deployment and troubleshooting.
- [ ] Validate the complete project from a clean clone.

## Contributing

Contributions are welcome!

1. Fork this repository.
2. Create a feature branch.
3. Make a focused change.
4. Test your changes locally.
5. Update relevant documentation.
6. Submit a pull request describing the changes and tests.

Please do not commit credentials, `.env` files, personal data, or dependency folders.

For larger changes, open an issue before implementation so the proposed approach can be discussed.

## Documentation Maintenance

This README is a living document.

At each major milestone, update:

- Architecture and service responsibilities.
- Repository structure.
- API documentation.
- Environment variables and setup instructions.
- Testing and verification steps.
- Current limitations.
- Completed and remaining roadmap items.

The goal is to make MEDICAP reproducible and understandable for developers who have never worked on the project before.

## Checkout and Payment Features

MEDICAP includes a simulated checkout and payment workflow integrated with the Payment Service.

### Features

- Checkout page with an order summary.
- Dummy payment methods:
  - UPI
  - Credit/Debit Card
  - Cash on Delivery
- Payment processing through the Payment Service.
- Automatic cart clearing after successful payment.
- Payment success confirmation with order and transaction details.
- PDF payment receipt generation and download.
- Payment history for the logged-in customer.
- Receipt downloads from payment history.

### Payment Receipt

Each successful dummy payment generates a PDF receipt containing:

- MEDICAP branding and logo.
- Customer name and email.
- Order ID and transaction ID.
- Transaction date and time.
- Payment method and payment status.
- Medicine names, quantities, and unit prices.
- Subtotal and total amount.

### Payment API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/payments` | Process a dummy payment |
| GET | `/api/payments` | Retrieve customer payment history |
| GET | `/api/payments/:transactionId/receipt` | Download PDF receipt |

**Note:** Payments are simulated for learning purposes. No real payment gateway or money transfer is involved. Payment records are stored in memory and reset when the Payment Service restarts.
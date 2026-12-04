# MEDICAP — Three-Microservice Application

MEDICAP is a learning-focused microservices project demonstrating how to build a customer-facing medicine shopping application using three independent backend microservices and one shared React frontend.

The project is developed step by step, with an emphasis on reproducible setup, clear architecture, and practical DevOps learning.

**Project status:** All three backend microservices and the shared React frontend are implemented. The complete customer workflow has been tested successfully using Docker Compose. Kubernetes, Istio, and CI/CD are planned next.

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Implementation Status](#implementation-status)
- [Repository Structure](#repository-structure)
- [Microservice Responsibilities](#microservice-responsibilities)
- [API Endpoints](#api-endpoints)
- [Application Workflows](#application-workflows)
- [Local Development Setup](#local-development-setup)
- [Docker and Docker Compose](#docker-and-docker-compose)
- [Environment Configuration and Security](#environment-configuration-and-security)
- [Current Limitations](#current-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)

---

## Project Overview

MEDICAP is an online medicine platform where customers can:

- Register and log in.
- Browse available medicines.
- Add medicines to a shopping cart.
- Update cart quantities.
- Remove medicines from the cart.
- View cart totals.
- Complete a simulated payment.
- View their payment history.
- Download PDF payment receipts.

The project also demonstrates:

- Independent backend microservices.
- REST API communication.
- JWT-based authentication and authorization.
- Frontend-to-backend integration.
- Inter-service communication.
- Docker containerization.
- Docker Compose orchestration.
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
| React Frontend | Shared customer interface | 3000 (Docker), 5173/5174 (Vite development) |

### Architecture Overview

```text
                    CUSTOMER
                       |
                       |
                React Frontend
                 (Nginx :80)
                 Host Port 3000
                       |
          ------------ | ------------
          |            |            |
          v            v            v
      Auth Service  Medicine     Payment
        :5001       Service      Service
                    :5002         :5003
                                   |
                                   |
                        Inter-Service Requests
                                   |
                         Auth + Medicine APIs
```

### Why one shared frontend?

Microservices do not require one frontend per backend service.

MEDICAP has one customer-facing application, so we use a shared React frontend. Each backend service independently manages its own business responsibilities and APIs.

This keeps the user experience consistent while allowing backend services to be developed and deployed independently.

### Authentication and Service Communication

- The Auth Service handles customer registration, login, and JWT generation.
- The Medicine Service verifies JWTs for protected cart operations.
- The Payment Service uses the JWT to retrieve customer information and communicate with the other backend services.
- The frontend sends authenticated requests to the relevant backend APIs.

JWT authentication handles customer identity and authorization. Service-to-service security and traffic management can be explored later using Istio.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Authentication | JSON Web Tokens, bcrypt |
| Communication | REST APIs, HTTP |
| PDF generation | PDFKit |
| Containerization | Docker |
| Container orchestration | Docker Compose |
| Frontend web server | Nginx |
| Development | npm, Git |
| Future orchestration | Kubernetes |
| Future service mesh | Istio |
| Future CI/CD | CI/CD pipelines |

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

**Port:** 5001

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

**Port:** 5002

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

- MEDICAP branding and logo.
- Customer details.
- Order ID and transaction ID.
- Date and time.
- Payment method and status.
- Purchased item names.
- Quantities and unit prices.
- Subtotal and total amount.

**Important:** This project uses simulated payments. It does not process real money or integrate a real payment gateway.

**Port:** 5003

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
- Add to Cart functionality.
- Shopping cart view and quantity management.
- Checkout and order summary.
- Dummy payment methods.
- Payment success confirmation.
- Payment history.
- PDF receipt download.
- Original MEDICAP logo and application branding.

The frontend is built using Vite and served through Nginx in its Docker container.

**Docker access:** `http://localhost:3000`

## Repository Structure

The project is organized around three independent backend services and one shared frontend.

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
│   ├── Dockerfile
│   ├── .dockerignore
│   └── package.json
│
├── services/
│   │
│   ├── auth-service/
│   │   ├── src/
│   │   │   ├── config/
│   │   │   ├── controllers/
│   │   │   ├── middleware/
│   │   │   ├── routes/
│   │   │   └── server.js
│   │   ├── Dockerfile
│   │   ├── .dockerignore
│   │   ├── .env
│   │   └── package.json
│   │
│   ├── medicine-service/
│   │   ├── src/
│   │   │   ├── config/
│   │   │   ├── controllers/
│   │   │   ├── middleware/
│   │   │   ├── routes/
│   │   │   └── server.js
│   │   ├── Dockerfile
│   │   ├── .dockerignore
│   │   ├── .env
│   │   └── package.json
│   │
│   └── payment-service/
│       ├── assets/
│       │   └── medicap-logo.png
│       ├── src/
│       │   ├── config/
│       │   ├── controllers/
│       │   ├── middleware/
│       │   ├── routes/
│       │   └── server.js
│       ├── Dockerfile
│       ├── .dockerignore
│       ├── .env
│       └── package.json
│
├── docker-compose.yml
├── README.md
└── .gitignore
```

**Note:** The `.env` files are local configuration files and must not be committed to Git. The tree above illustrates their local presence.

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

### Customer Registration and Login

1. Customer enters registration or login details in React.
2. Frontend sends the request to Auth Service.
3. Auth Service validates the credentials.
4. Passwords are securely hashed using bcrypt during registration.
5. Auth Service returns a JWT and customer details after successful login.
6. Frontend stores the token and user information.
7. Customer Dashboard becomes visible.
8. The frontend sends the JWT with protected API requests.

### Medicine and Cart Workflow

1. Customer opens the medicine catalog.
2. Frontend retrieves medicines from Medicine Service.
3. Customer adds medicines to the cart.
4. Medicine Service handles cart operations.
5. Customer can view the cart, update quantities, remove items, and view the total.

### Payment Workflow

1. Customer proceeds to checkout.
2. Frontend sends the selected payment method to Payment Service.
3. Payment Service retrieves the authenticated customer's profile from Auth Service.
4. Payment Service retrieves the customer's cart from Medicine Service.
5. Payment Service calculates the order amount.
6. A dummy payment is recorded.
7. An order ID and transaction ID are generated.
8. Medicine Service is asked to clear the cart after successful payment.
9. Customer receives payment confirmation.
10. A branded PDF receipt can be downloaded.
11. Customer can view payment history and download previous receipts.

## Local Development Setup

### Prerequisites

Install:

- Git
- Node.js 20 or newer recommended
- npm
- VS Code or another code editor

The current development version uses in-memory data stores, so a separate database is not required yet.

### 1. Clone the Repository

```bash
git clone https://github.com/Srijangupta60/AWS-Three-Microservice-Project.git

cd AWS-Three-Microservice-Project
```

### 2. Install Dependencies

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

### 3. Configure Environment Variables

Create the required local `.env` files for the backend services.

Services that issue or verify JWTs must use the same JWT signing secret.

Do not commit:

- `.env` files.
- Passwords.
- JWT secrets.
- API keys.
- Other sensitive credentials.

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

The development URL is generally:

- `http://localhost:5173/`
- `http://localhost:5174/` if the default port is already occupied.

Keep all four development servers running while testing the application.

## Docker and Docker Compose

MEDICAP is containerized into four independent Docker images:

1. Auth Service.
2. Medicine Service.
3. Payment Service.
4. Shared React Frontend served by Nginx.

Docker Compose runs all four containers together and provides networking between the backend services.

### Docker Prerequisites

Install:

- Docker Desktop or Docker Engine.
- Docker Compose.

Verify the installation:

```bash
docker --version
docker compose version
```

### Docker Images and Ports

| Component | Docker Image | Host Port | Container Port |
|---|---|---:|---:|
| Auth Service | `medicap-auth-service:1.0` | 5001 | 5001 |
| Medicine Service | `medicap-medicine-service:1.0` | 5002 | 5002 |
| Payment Service | `medicap-payment-service:1.0` | 5003 | 5003 |
| Frontend | `medicap-frontend:1.0` | 3000 | 80 |

### Docker Compose Configuration

The root `docker-compose.yml` defines all four services.

```yaml
services:

  # Auth Service
  auth-service:
    build:
      context: ./services/auth-service
    image: medicap-auth-service:1.0
    env_file:
      - ./services/auth-service/.env
    ports:
      - "5001:5001"

  # Medicine Service
  medicine-service:
    build:
      context: ./services/medicine-service
    image: medicap-medicine-service:1.0
    env_file:
      - ./services/medicine-service/.env
    ports:
      - "5002:5002"

  # Payment Service
  payment-service:
    build:
      context: ./services/payment-service
    image: medicap-payment-service:1.0
    env_file:
      - ./services/payment-service/.env
    environment:
      AUTH_SERVICE_URL: http://auth-service:5001
      MEDICINE_SERVICE_URL: http://medicine-service:5002
    ports:
      - "5003:5003"
    depends_on:
      - auth-service
      - medicine-service

  # React Frontend with Nginx
  frontend:
    build:
      context: ./frontend
    image: medicap-frontend:1.0
    ports:
      - "3000:80"
    depends_on:
      - auth-service
      - medicine-service
      - payment-service
```

### Start the Complete Application

Run the following command from the project root:

```bash
docker compose up -d --build
```

This command:

- Builds the four Docker images.
- Creates the default Docker Compose network.
- Creates and starts the four containers.
- Connects the containers to the Compose network.

### Verify Running Containers

```bash
docker compose ps
```

All four services should be running.

### Access MEDICAP

Open the frontend in your browser:

```text
http://localhost:3000
```

You can now test registration, login, medicine browsing, cart operations, dummy checkout, payment history, and PDF receipt downloads.

### View Container Logs

View logs from all services:

```bash
docker compose logs -f
```

View logs for an individual service:

```bash
docker compose logs -f auth-service
```

```bash
docker compose logs -f medicine-service
```

```bash
docker compose logs -f payment-service
```

```bash
docker compose logs -f frontend
```

### Stop the Application

```bash
docker compose down
```

This stops and removes the containers and the default Compose network. It does not remove the built images.

To start the existing stack again:

```bash
docker compose up -d
```

### Docker Networking

Docker Compose automatically creates a shared default network for the application.

Containers can communicate with one another using their Compose service names.

For example, the Payment Service uses:

```text
http://auth-service:5001
http://medicine-service:5002
```

These are internal Docker network addresses. The Payment Service does not need to use `localhost` to reach the other containers.

The browser-based React frontend uses the published host ports:

```text
http://localhost:5001
http://localhost:5002
http://localhost:5003
```

This is because the browser runs outside the Docker network.

**Important:** Docker Compose `depends_on` controls startup order, but it does not guarantee that a dependency is fully ready to accept requests.

### Environment Variables in Docker

Backend `.env` files are loaded into containers using the Compose `env_file` configuration.

The `.dockerignore` files exclude `.env` files from Docker build contexts.

This keeps local secrets out of the built images while allowing the containers to receive their runtime configuration.

### Docker Storage Note

The current MEDICAP application uses in-memory data stores.

No persistent Docker volumes have been configured for application data.

As a result, restarting or recreating the relevant service can reset:

- Customer accounts.
- Medicine and cart data.
- Payment history.

Persistent database storage can be introduced in a future implementation stage.

## Environment Configuration and Security

- JWT signing and verification secrets must match between relevant backend services.
- Customer passwords are hashed using bcrypt.
- Never store plaintext passwords.
- The current frontend stores JWTs in local storage for learning purposes. This is not a universal production security recommendation.
- Never commit environment files or credentials.
- Backend `.env` files are passed to containers at runtime through Docker Compose.
- `.dockerignore` excludes `.env` files from Docker build contexts.
- Payments are simulated, not real.
- Local browser access uses published host ports.
- Container-to-container communication uses Docker Compose service names.

## Current Limitations

The current implementation is designed for learning and local development.

- Customer accounts are stored in memory.
- Medicine and cart data are stored in memory.
- Payment history is stored in memory.
- Restarting or recreating relevant services can reset their in-memory data.
- No real payment gateway is integrated.
- No persistent database has been implemented yet.
- Kubernetes deployment is not implemented yet.
- Istio service mesh is not implemented yet.
- CI/CD pipelines are not implemented yet.

These limitations will be updated as the project evolves.

## Roadmap

### Application Development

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
- [x] Connect Add to Cart functionality.
- [x] Implement frontend cart view.
- [x] Implement checkout and payment flow.
- [x] Display payment history.
- [x] Add PDF receipt download to frontend.

### Docker and Containerization

- [x] Create Dockerfile for Auth Service.
- [x] Create Dockerfile for Medicine Service.
- [x] Create Dockerfile for Payment Service.
- [x] Create Dockerfile for shared React frontend.
- [x] Build and test Docker images.
- [x] Run the containers together locally using Docker Compose.
- [x] Verify inter-service communication through Docker networking.
- [x] Test the complete customer workflow using Docker Compose.

### Kubernetes and Deployment

- [ ] Add Kubernetes manifests.
- [ ] Deploy the application to Kubernetes.
- [ ] Configure service discovery and networking.
- [ ] Validate the complete application on Kubernetes.

### Service Mesh

- [ ] Introduce Istio service mesh.
- [ ] Configure service-to-service traffic management.
- [ ] Explore service-to-service security using mTLS.
- [ ] Explore observability and traffic policies.

### CI/CD and Final Documentation

- [ ] Implement CI/CD pipelines.
- [ ] Automate Docker image builds.
- [ ] Automate image publishing.
- [ ] Automate deployment updates.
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
- Docker and deployment instructions.
- Testing and verification steps.
- Current limitations.
- Completed and remaining roadmap items.

The goal is to make MEDICAP reproducible and understandable for developers who have never worked on the project before.

---

**MEDICAP — Learning Microservices, Docker, and DevOps Step by Step.**

Payments are simulated for learning purposes. No real payment gateway or money transfer is involved.
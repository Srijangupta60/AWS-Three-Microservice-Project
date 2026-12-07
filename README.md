# MEDICAP — AWS Three-Microservice Project

MEDICAP is a learning-focused microservices application that demonstrates how to build, containerize, and deploy a medicine shopping platform using three independent backend microservices and one shared React frontend.

The project is being developed step by step to learn microservices, Docker, AWS, Terraform, Kubernetes, and DevOps practices.

**Current status:** The application and Docker Compose setup are implemented and tested locally. AWS infrastructure Terraform modules and Kubernetes manifests have been created and validated locally. AWS infrastructure has not yet been deployed.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Application Implementation](#application-implementation)
- [Database Design](#database-design)
- [API Endpoints](#api-endpoints)
- [Application Workflows](#application-workflows)
- [Repository Structure](#repository-structure)
- [Local Development Setup](#local-development-setup)
- [Docker and Docker Compose](#docker-and-docker-compose)
- [AWS Infrastructure with Terraform](#aws-infrastructure-with-terraform)
- [Kubernetes Deployment Configuration](#kubernetes-deployment-configuration)
- [Environment Configuration](#environment-configuration)
- [Current Implementation Status](#current-implementation-status)
- [Current Limitations](#current-limitations)
- [Roadmap](#roadmap)

---

## Project Overview

MEDICAP is an online medicine shopping application where customers can:

- Register and log in.
- Browse available medicines.
- Add medicines to a shopping cart.
- Update cart quantities.
- Remove medicines from the cart.
- View cart totals.
- Complete simulated payments.
- View payment history.
- Download PDF payment receipts.

The project demonstrates:

- Three independent backend microservices.
- One shared React frontend.
- REST API communication.
- JWT-based authentication and authorization.
- Inter-service communication.
- DynamoDB integration.
- Docker containerization.
- Docker Compose orchestration.
- AWS infrastructure provisioning using Terraform.
- Kubernetes deployments using Kustomize.
- Environment separation for Dev, QE, and Prod.
- AWS IAM roles for Kubernetes workloads.

## Architecture

MEDICAP uses three independent backend services and one shared React frontend.

### Application Architecture

| Component | Responsibility | Port |
|---|---|---:|
| Auth Service | Registration, login, JWT authentication and customer profiles | 5001 |
| Medicine Service | Medicine catalog and shopping cart | 5002 |
| Payment Service | Dummy payments, payment history and PDF receipts | 5003 |
| React Frontend | Shared customer interface | 3000 (Docker), 5173/5174 (Vite) |
| DynamoDB Local | Local database development | 8000 |

### Microservices Architecture

```text
                    CUSTOMER
                       |
                       v
                 React Frontend
                    (Nginx)
                       |
          ------------ | ------------
          |            |            |
          v            v            v
      Auth Service  Medicine     Payment
        :5001       Service      Service
                    :5002         :5003
                       |            |
                       |            |
                       v            v
                    DynamoDB    DynamoDB
```

### Why One Shared Frontend?

MEDICAP has one customer-facing application, so a single React frontend communicates with all three backend services.

Each backend service independently manages its own business responsibilities and APIs.

This keeps the customer experience consistent while allowing backend services to be developed and deployed independently.

### Planned AWS Architecture

The target AWS architecture is:

```text
                    CUSTOMER
                       |
                       v
                    Route 53
                       |
                       v
                   CloudFront
                       |
                       v
                Application Load
                  Balancer
                       |
                       v
                      EKS
                       |
          ---------------------------
          |            |            |
          v            v            v
       Auth         Medicine      Payment
       Service      Service       Service
          |            |            |
          ------------ | ------------
                       |
                       v
                    DynamoDB

        ECR  -> Container Images
        IAM  -> Workload Permissions
        CloudWatch -> Monitoring and Logs
        Argo CD -> Kubernetes Application Deployment
```

This is the planned architecture. The AWS infrastructure has not yet been provisioned.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Authentication | JWT, bcrypt |
| API Communication | REST APIs, HTTP |
| Database | Amazon DynamoDB |
| Local Database | DynamoDB Local |
| AWS SDK | AWS SDK for JavaScript |
| PDF Generation | PDFKit |
| Containerization | Docker |
| Container Orchestration | Docker Compose, Kubernetes |
| Kubernetes Configuration | Kustomize |
| Infrastructure as Code | Terraform |
| Container Registry | Amazon ECR |
| Kubernetes Platform | Amazon EKS |
| Load Balancing | AWS Application Load Balancer |
| IAM | AWS IAM and EKS workload IAM roles |
| Monitoring | Amazon CloudWatch |
| GitOps (planned) | Argo CD |
| Service Mesh (planned) | Istio |

---

## Application Implementation

### 1. Auth Service

**Location:** `services/auth-service/`

**Port:** 5001

Implemented features:

- Customer registration.
- Customer login.
- Password hashing using bcrypt.
- JWT generation.
- JWT authentication middleware.
- Customer role authorization.
- Admin account initialization.
- Customer profile endpoint.
- Admin dashboard endpoint.
- DynamoDB integration for customer data.

The Auth Service manages customer identity and authentication.

### 2. Medicine Service

**Location:** `services/medicine-service/`

**Port:** 5002

Implemented features:

- Medicine catalog.
- Retrieve medicine by ID.
- Add medicine to cart.
- View customer cart.
- Calculate cart total.
- Update cart quantities.
- Remove individual cart items.
- Clear cart.
- JWT verification for protected cart operations.
- DynamoDB integration for cart data.

Current sample medicine catalog:

| Medicine | Price | Stock |
|---|---:|---:|
| Paracetamol | ₹30 | 100 |
| Cetirizine | ₹45 | 80 |
| Vitamin C | ₹120 | 60 |
| Antacid | ₹55 | 75 |

The current cart implementation allows a maximum of five units per medicine.

### 3. Payment Service

**Location:** `services/payment-service/`

**Port:** 5003

Implemented features:

- Retrieve customer details from Auth Service.
- Retrieve customer cart from Medicine Service.
- Calculate order totals.
- Process simulated payments.
- Generate order and transaction IDs.
- Maintain customer-specific payment history.
- Clear the cart after successful payment.
- Generate downloadable PDF receipts using PDFKit.
- Use the MEDICAP logo in receipts.
- DynamoDB integration for payment records.

**Important:** Payments are simulated for learning purposes. No real money is transferred and no real payment gateway is integrated.

### 4. Shared React Frontend

**Location:** `frontend/`

Implemented features:

- MEDICAP-branded login screen.
- Customer registration.
- Login integration with Auth Service.
- JWT storage in browser local storage.
- Customer dashboard.
- Customer welcome message.
- Logout functionality.
- Medicine catalog integration.
- Add to Cart functionality.
- Shopping cart view and quantity management.
- Checkout and order summary.
- Dummy payment methods.
- Payment success confirmation.
- Payment history.
- PDF receipt download.
- MEDICAP logo and application branding.

The frontend is built with Vite and served through Nginx in Docker.

---

## Database Design

MEDICAP uses Amazon DynamoDB for application data.

For local development, DynamoDB Local is used through Docker Compose.

The application currently uses three DynamoDB tables:

| Table | Used By | Purpose |
|---|---|---|
| `medicap-users` | Auth Service | Customer and admin records |
| `medicap-carts` | Medicine Service | Customer shopping carts |
| `medicap-payments` | Payment Service | Payment and transaction history |

### Database Access

- Auth Service accesses the users table.
- Medicine Service accesses the carts table.
- Payment Service accesses the payments table.
- Backend services use the AWS SDK for JavaScript.
- In AWS, services will access DynamoDB using IAM workload roles.
- Local development uses DynamoDB Local and its local endpoint.

The medicine catalog currently uses application configuration rather than a separate DynamoDB table.

---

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
| POST | `/api/cart` | Add medicine to cart |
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

Protected API requests use:

```http
Authorization: Bearer <JWT>
```

---

## Application Workflows

### Customer Registration and Login

1. Customer enters registration or login details.
2. Frontend sends the request to Auth Service.
3. Auth Service validates credentials.
4. Passwords are hashed using bcrypt during registration.
5. Auth Service returns a JWT and customer information after successful login.
6. Frontend stores the token and customer information.
7. Customer dashboard becomes available.

### Medicine and Cart Workflow

1. Customer opens the medicine catalog.
2. Frontend retrieves medicines from Medicine Service.
3. Customer adds medicines to the cart.
4. Medicine Service handles cart operations.
5. Cart information is stored in DynamoDB.
6. Customer can view, update, and remove cart items.

### Payment Workflow

1. Customer proceeds to checkout.
2. Frontend sends the selected payment method to Payment Service.
3. Payment Service retrieves customer information from Auth Service.
4. Payment Service retrieves the cart from Medicine Service.
5. Payment Service calculates the order amount.
6. A simulated payment is recorded.
7. Order and transaction IDs are generated.
8. Cart is cleared after successful payment.
9. Customer receives payment confirmation.
10. Customer can download a PDF receipt.
11. Customer can view payment history.

---

## Repository Structure

The repository contains the frontend, backend microservices, Docker configuration, Terraform modules, and Kubernetes manifests.

```text
AWS-Three-Microservice-Project/
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── .dockerignore
│   └── package.json
│
├── services/
│   ├── auth-service/
│   │   ├── src/
│   │   │   ├── config/
│   │   │   ├── controllers/
│   │   │   ├── middleware/
│   │   │   ├── routes/
│   │   │   └── server.js
│   │   ├── Dockerfile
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
│   │   └── package.json
│   │
│   └── payment-service/
│       ├── assets/
│       ├── src/
│       │   ├── config/
│       │   ├── controllers/
│       │   ├── middleware/
│       │   ├── routes/
│       │   └── server.js
│       ├── Dockerfile
│       └── package.json
│
├── terraform/
│   ├── backend-bootstrap/
│   │   └── s3/
│   ├── environments/
│   │   └── dev/
│   ├── modules/
│   │   ├── network/
│   │   ├── iam/
│   │   ├── ecr/
│   │   ├── eks/
│   │   ├── alb/
│   │   ├── cloudwatch/
│   │   ├── cloudfront/
│   │   ├── dynamodb/
│   │   └── workload-iam/
│   ├── main.tf
│   ├── providers.tf
│   ├── variables.tf
│   ├── outputs.tf
│   └── versions.tf
│
├── kubernetes/
│   ├── base/
│   │   ├── auth-service/
│   │   ├── medicine-service/
│   │   ├── payment-service/
│   │   ├── frontend/
│   │   └── kustomization.yaml
│   │
│   └── overlays/
│       ├── dev/
│       ├── qe/
│       └── prod/
│
├── docker-compose.yml
├── README.md
└── .gitignore
```

The tree shows the main project structure. Individual files and additional configuration may be added as implementation progresses.

---

## Local Development Setup

### Prerequisites

Install:

- Git
- Node.js and npm
- Docker
- Docker Compose
- VS Code or another code editor

### 1. Clone the Repository

```bash
git clone https://github.com/Srijangupta60/AWS-Three-Microservice-Project.git

cd AWS-Three-Microservice-Project
```

### 2. Install Dependencies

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

Configure the required database settings, AWS region, application environment, and JWT settings.

Services that issue or verify JWTs must use the same signing secret.

Do not commit real credentials, passwords, JWT secrets, or API keys.

### 4. Start the Frontend and Backend Services

Each application can be started independently during local development.

Auth Service:

```bash
cd services/auth-service
npm start
```

Medicine Service:

```bash
cd services/medicine-service
npm run dev
```

Payment Service:

```bash
cd services/payment-service
npm run dev
```

Frontend:

```bash
cd frontend
npm run dev
```

The development frontend URL is generally `http://localhost:5173/`, or `http://localhost:5174/` if the default port is occupied.

For local database-backed development, start DynamoDB Local using Docker Compose as described below.

---

## Docker and Docker Compose

MEDICAP runs as five Docker Compose services:

1. Auth Service.
2. Medicine Service.
3. Payment Service.
4. Shared React Frontend.
5. DynamoDB Local.

### Docker Prerequisites

Install Docker Desktop or Docker Engine with Docker Compose.

Verify:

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
| DynamoDB Local | `amazon/dynamodb-local` | 8000 | 8000 |

### Start the Complete Application

Run from the project root:

```bash
docker compose up -d --build
```

This command builds the application images, creates the Docker network, and starts the containers.

### Verify Running Containers

```bash
docker compose ps
```

The five services should be running.

### Access MEDICAP

Open:

```text
http://localhost:3000
```

### View Logs

All services:

```bash
docker compose logs -f
```

Individual services:

```bash
docker compose logs -f auth-service
docker compose logs -f medicine-service
docker compose logs -f payment-service
docker compose logs -f frontend
docker compose logs -f dynamodb-local
```

### Stop the Application

```bash
docker compose down
```

### Docker Networking

Docker Compose creates a shared network for the application.

Containers communicate using their Compose service names.

The Payment Service uses:

```text
http://auth-service:5001
http://medicine-service:5002
```

The browser accesses the backend APIs through the published host ports.

### DynamoDB Local

DynamoDB Local runs as a separate Docker Compose service.

Its local endpoint is:

```text
http://dynamodb-local:8000
```

The backend services use this endpoint during local development.

When deployed to AWS, the services will connect to Amazon DynamoDB instead of DynamoDB Local.

### Docker Storage

DynamoDB Local is used for local database development. Its persistence depends on the configured Docker storage.

For AWS deployments, Amazon DynamoDB provides the application database.

---

## AWS Infrastructure with Terraform

Terraform is used to define and provision the AWS infrastructure.

**AWS Region:** `us-east-2` (US East — Ohio)

### Terraform Module Structure

The Terraform configuration is organized into modules:

| Module | Responsibility |
|---|---|
| `network` | VPC and subnet networking |
| `iam` | General AWS IAM roles and policies |
| `ecr` | Container image repositories |
| `eks` | Kubernetes cluster infrastructure |
| `alb` | Application Load Balancer-related resources |
| `cloudwatch` | Monitoring and logging resources |
| `cloudfront` | CDN distribution |
| `dynamodb` | Application DynamoDB tables |
| `workload-iam` | IAM roles for Kubernetes service accounts |

### Terraform Workflow

Terraform configuration is organized under:

```text
terraform/
```

The normal workflow is:

```bash
cd terraform
terraform init
terraform fmt -recursive
terraform validate
terraform plan
```

Review the plan before applying infrastructure.

**Current status:** Terraform modules and configuration have been created and validated. A previous plan was reviewed, but Terraform Apply has not been performed. AWS resources are therefore not yet deployed through this project configuration.

### Workload IAM

The workload IAM module defines separate IAM roles for:

- Auth Service.
- Medicine Service.
- Payment Service.

These roles are intended to allow each backend service to access only its required DynamoDB table.

The roles use EKS OIDC trust relationships and Kubernetes ServiceAccount identities.

---

## Kubernetes Deployment Configuration

Kubernetes manifests are organized using Kustomize.

The project uses one shared base and three environment overlays.

### Kubernetes Directory Structure

```text
kubernetes/
│
├── base/
│   ├── auth-service/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   ├── configmap.yaml
│   │   └── secret.yaml
│   │
│   ├── medicine-service/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   ├── configmap.yaml
│   │   └── secret.yaml
│   │
│   ├── payment-service/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   ├── configmap.yaml
│   │   └── secret.yaml
│   │
│   ├── frontend/
│   │   ├── deployment.yaml
│   │   └── service.yaml
│   │
│   └── kustomization.yaml
│
└── overlays/
    ├── dev/
    │   ├── namespace.yaml
    │   ├── serviceaccounts.yaml
    │   ├── kustomization.yaml
    │   └── frontend-service-patch.yaml
    │
    ├── qe/
    │   ├── namespace.yaml
    │   ├── serviceaccounts.yaml
    │   ├── kustomization.yaml
    │   ├── configmap-patch.yaml
    │   └── ingress.yaml
    │
    └── prod/
        ├── namespace.yaml
        ├── serviceaccounts.yaml
        ├── kustomization.yaml
        ├── configmap-patch.yaml
        └── ingress.yaml
```

### Base Configuration

The shared base contains environment-independent resources:

- Four Deployments.
- Four Services.
- Three ConfigMaps.
- Three Kubernetes Secrets.

The four Deployments are:

- `auth-service`
- `medicine-service`
- `payment-service`
- `frontend`

The four Services are:

- `auth-service`
- `medicine-service`
- `payment-service`
- `frontend-service`

### Environment Namespaces

Each environment uses a separate Kubernetes namespace.

| Environment | Namespace |
|---|---|
| Dev | `app-dev` |
| QE | `app-qe` |
| Prod | `app-prod` |

### Environment Configuration

The `APP_ENV` variable is configured separately for each environment.

| Environment | APP_ENV |
|---|---|
| Dev | `dev` |
| QE | `qe` |
| Prod | `prod` |

The ConfigMap patches in QE and Prod override the default Dev configuration.

### Deployments and Services

All four Deployments use matching labels and selectors.

| Component | Label |
|---|---|
| Auth | `app: auth-service` |
| Medicine | `app: medicine-service` |
| Payment | `app: payment-service` |
| Frontend | `app: frontend` |

Each Service uses a selector matching its corresponding Pod label.

Backend Services use `ClusterIP` for internal communication.

### ConfigMaps

The three backend ConfigMaps provide non-sensitive configuration, including:

- Application port.
- Application environment.
- AWS region.
- DynamoDB table names.
- Internal backend service URLs.

The Payment Service uses Kubernetes service discovery:

```text
http://auth-service:5001
http://medicine-service:5002
```

### Kubernetes Secrets

Three Kubernetes Secrets are defined:

- `auth-service-secret`
- `medicine-service-secret`
- `payment-service-secret`

They provide the JWT and admin password configuration required by the services.

The current manifests contain placeholder values. Real values must be configured before deployment.

Do not put real credentials into Git-tracked manifests.

### ServiceAccounts and Workload IAM

Each backend Deployment references its own Kubernetes ServiceAccount:

| Service | ServiceAccount |
|---|---|
| Auth | `auth-service-sa` |
| Medicine | `medicine-service-sa` |
| Payment | `payment-service-sa` |

The ServiceAccounts contain annotations for their corresponding AWS IAM role ARNs.

The role ARN placeholders must be replaced with actual Terraform output values before deploying to EKS.

The same ServiceAccount definitions are included in each environment overlay.

### Frontend Exposure

The frontend Service is configured differently by environment.

| Environment | Service Type | Access |
|---|---|---|
| Dev | `LoadBalancer` | Dedicated external AWS load balancer |
| QE | `ClusterIP` | Shared ALB Ingress |
| Prod | `ClusterIP` | Shared ALB Ingress |

The Dev environment uses a Kustomize patch to change the frontend Service type to `LoadBalancer`.

QE and Prod retain `ClusterIP`.

### Shared ALB Ingress

QE and Prod each have an Ingress resource.

Both Ingress resources use the same AWS Load Balancer Controller group:

```text
medicap-shared-alb
```

This allows them to share one Application Load Balancer.

The intended routing is:

| Environment | Hostname Placeholder | Backend |
|---|---|---|
| QE | `qe.medicap.example.com` | `frontend-service` |
| Prod | `prod.medicap.example.com` | `frontend-service` |

Both Ingress resources use:

- Ingress class: `alb`
- Scheme: `internet-facing`
- Target type: `ip`
- HTTP listener on port 80

The hostnames are temporary placeholders. A real domain and DNS records will be configured later.

The AWS Load Balancer Controller must be available in the EKS cluster for these Ingress resources to provision an ALB.

### Validate Kubernetes Manifests

Validate the shared base:

```bash
kubectl kustomize kubernetes/base
```

Validate Dev:

```bash
kubectl kustomize kubernetes/overlays/dev
```

Validate QE:

```bash
kubectl kustomize kubernetes/overlays/qe
```

Validate Prod:

```bash
kubectl kustomize kubernetes/overlays/prod
```

All four configurations have been rendered successfully using `kubectl kustomize`.

**Current status:** Kubernetes manifests are created and locally validated. They have not yet been deployed to an EKS cluster.

---

## Environment Configuration

The application uses different environment configurations for local development and AWS deployment.

### Local Development

- DynamoDB Local endpoint is configured for local development.
- Local `.env` files provide backend configuration.
- Docker Compose service names are used for inter-service communication.

### AWS Deployment

- AWS Region: `us-east-2`.
- DynamoDB Local endpoint is not used.
- Backend services will connect to Amazon DynamoDB.
- Kubernetes ConfigMaps provide non-sensitive configuration.
- Kubernetes Secrets provide sensitive application settings.
- IAM workload roles provide access to AWS resources.

### Security Notes

- Never commit real passwords or JWT secrets.
- Never commit AWS access keys.
- Use the appropriate IAM role for each backend service.
- Keep payment processing simulated until a real payment gateway is intentionally introduced.
- The current Kubernetes Secret files contain placeholders and must be configured before deployment.

---

## Current Implementation Status

| Area | Status |
|---|---|
| Auth Service | Implemented |
| Medicine Service | Implemented |
| Payment Service | Implemented |
| Shared React Frontend | Implemented |
| DynamoDB Integration | Implemented |
| Dockerfiles | Created |
| Docker Compose | Implemented and locally tested |
| End-to-end local application testing | Completed |
| Terraform module structure | Created |
| Terraform configuration validation | Completed |
| Terraform Apply | Pending |
| Kubernetes base manifests | Created |
| Kubernetes environment overlays | Created |
| Kubernetes labels and selectors | Validated |
| Kubernetes ConfigMaps and Secrets | Created |
| Kubernetes ServiceAccounts | Created |
| Dev frontend LoadBalancer configuration | Created and validated |
| QE and Prod shared ALB Ingress | Created |
| EKS deployment | Pending |
| Argo CD | Pending |
| Istio | Pending |
| CI/CD pipelines | Pending |

---

## Current Limitations

This is a learning project, and some components are intentionally simplified.

- Payments are simulated.
- The actual AWS infrastructure has not yet been deployed.
- Kubernetes images still use temporary local image references and must be updated to ECR image URIs.
- Kubernetes Secret values are placeholders.
- IAM role ARN annotations are placeholders.
- Ingress hostnames are temporary.
- HTTPS and real domain configuration are pending.
- Argo CD has not yet been configured.
- Istio has not yet been introduced.
- CI/CD pipelines have not yet been implemented.

These items will be updated as the project progresses.

---

## Roadmap

### Application Development

- [x] Create Auth Service.
- [x] Implement registration and login.
- [x] Implement JWT authentication.
- [x] Create Medicine Service.
- [x] Implement medicine catalog APIs.
- [x] Implement cart APIs.
- [x] Create Payment Service.
- [x] Implement simulated payment processing.
- [x] Implement payment history.
- [x] Generate branded PDF receipts.
- [x] Create shared React frontend.
- [x] Connect frontend to all three backend services.
- [x] Implement checkout and receipt download.
- [x] Integrate DynamoDB into backend services.

### Docker and Containerization

- [x] Create Dockerfile for Auth Service.
- [x] Create Dockerfile for Medicine Service.
- [x] Create Dockerfile for Payment Service.
- [x] Create Dockerfile for shared React frontend.
- [x] Build and test Docker images.
- [x] Configure Docker Compose.
- [x] Add DynamoDB Local to Docker Compose.
- [x] Test inter-service communication.
- [x] Test the complete customer workflow.

### AWS Infrastructure with Terraform

- [x] Create Terraform module structure.
- [x] Create network module.
- [x] Create IAM module.
- [x] Create ECR module.
- [x] Create EKS module.
- [x] Create ALB module.
- [x] Create CloudWatch module.
- [x] Create CloudFront module.
- [x] Create DynamoDB module.
- [x] Create workload IAM module.
- [x] Validate Terraform configuration.
- [ ] Review final Terraform plan.
- [ ] Provision AWS infrastructure.
- [ ] Retrieve ECR repository URLs.
- [ ] Configure workload IAM role ARNs.

### Kubernetes

- [x] Create Kubernetes base structure.
- [x] Create Auth Deployment and Service.
- [x] Create Medicine Deployment and Service.
- [x] Create Payment Deployment and Service.
- [x] Create Frontend Deployment and Service.
- [x] Add application labels and selectors.
- [x] Create ConfigMaps.
- [x] Create Secrets.
- [x] Create Dev, QE, and Prod namespaces.
- [x] Create ServiceAccounts.
- [x] Configure environment-specific APP_ENV values.
- [x] Configure Dev frontend LoadBalancer.
- [x] Create QE Ingress.
- [x] Create Prod Ingress.
- [x] Configure both Ingress resources to share an ALB group.
- [x] Validate all Kustomize overlays.
- [ ] Update container images to ECR URIs.
- [ ] Configure actual Secrets and IAM role ARNs.
- [ ] Deploy applications to EKS.
- [ ] Verify application connectivity.

### GitOps and Service Mesh

- [ ] Install and configure Argo CD.
- [ ] Connect Argo CD to the repository.
- [ ] Configure Dev, QE, and Prod applications.
- [ ] Introduce Istio service mesh.
- [ ] Explore service-to-service traffic management.
- [ ] Explore mTLS and service security.
- [ ] Explore service observability.

### CI/CD and Final Documentation

- [ ] Implement CI/CD pipelines.
- [ ] Automate Docker image builds.
- [ ] Push images to Amazon ECR.
- [ ] Automate Kubernetes deployment updates.
- [ ] Configure Route 53 and domain names.
- [ ] Configure CloudFront.
- [ ] Configure HTTPS.
- [ ] Complete end-to-end AWS deployment testing.
- [ ] Update final architecture and deployment documentation.

---

## Documentation Maintenance

This README is a living document.

It will be updated at each major milestone to reflect:

- Architecture changes.
- Application implementation.
- Terraform infrastructure.
- Kubernetes configuration.
- Deployment instructions.
- Testing and validation.
- Current limitations.
- Completed and remaining roadmap items.

The objective is to keep MEDICAP reproducible and understandable for developers learning microservices and AWS DevOps.

---

**MEDICAP — Learning Microservices, AWS, Docker, Terraform, and Kubernetes Step by Step.**

*Payments are simulated for learning purposes. No real payment gateway or money transfer is involved.*
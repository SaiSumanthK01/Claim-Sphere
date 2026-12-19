# ClaimSphere

ClaimSphere is a healthcare insurance claims management demo. It brings patients, hospitals, reviewers, and administrators into one interface to submit, review, and track claims.

## Demo sign-in

All demo accounts use the password `ClaimSphere@2026`.

| Role | Email |
| --- | --- |
| Patient | `patient@claimsphere.io` |
| Patient | `patient.maya@claimsphere.io` |
| Hospital | `hospital@claimsphere.io` |
| Hospital | `hospital.valley@claimsphere.io` |
| Reviewer | `reviewer@claimsphere.io` |
| Administrator | `admin@claimsphere.io` |

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 18, JavaScript, Vite 6, Tailwind CSS 3, React Router, Recharts, Axios, and Lucide React |
| Frontend testing and build | Vitest, Testing Library, PostCSS, and Autoprefixer |
| Backend | Java 21, Spring Boot 3.3, Spring Cloud, Maven, Spring Security, JWT, Spring Data JPA, Flyway, and Springdoc OpenAPI |
| Database and messaging | PostgreSQL 16 and Apache Kafka 3.8 |
| Document storage | MinIO for local S3-compatible storage; backend dependencies include AWS S3 and Azure Blob SDKs |
| AI service | Python, FastAPI, Uvicorn, PaddleOCR, PaddlePaddle, Hugging Face Transformers, PyTorch, XGBoost, SHAP, and scikit-learn |
| AI/data utilities | NumPy, pandas, Joblib, Pillow, PyMuPDF, pytest, and HTTPX |
| Containers and deployment | Docker, Docker Compose, Kubernetes manifests, and Helm |
| Monitoring and CI | Prometheus, Grafana, and GitHub Actions |

The Vercel instructions below deploy the **frontend demo only**. The backend, database, and AI service are not deployed by that process.

## Run the frontend locally

You need Node.js and npm installed.

```bash
cd frontend
npm ci
npm run dev
```

Open the local address printed by Vite (usually `http://localhost:5173`).

To run the frontend tests and production build:

```bash
npm test
npm run build
```

## Repository overview

```text
frontend/       React web application and Vercel configuration
backend/        Spring Boot services
ai-service/     FastAPI AI service
database/       Database migrations
docker-compose.yml
```

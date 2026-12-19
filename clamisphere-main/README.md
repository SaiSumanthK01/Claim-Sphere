# ClaimSphere

ClaimSphere is a healthcare insurance claims management demo. It brings patients, hospitals, reviewers, and administrators into one interface to submit, review, and track claims.

> **Demo notice:** This project uses fictional sample records and illustrative AI risk indicators. It is not connected to a real insurer, and AI indicators do not make coverage decisions. Do not enter real patient or insurance information.

## What you can do

- Submit and track claims through role-specific dashboards.
- Review claim details, status, documents, and activity.
- Explore dashboard charts, risk indicators, and claim filters and sorting.
- Preview fictional claim documents generated for the demo.
- Sign in as a patient, hospital, reviewer, or administrator.

The demo stores its sample data in the current browser. Changes are not shared with other users and may be cleared when browser storage is cleared.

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

These are demo credentials only; never use them for real accounts.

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

## Deploy the demo free with GitHub and Vercel

Vercel can build the frontend from a GitHub repository and automatically redeploy it when you push updates.

### 1. Push the project to GitHub

Create a GitHub repository. In the project folder, commit and push your changes using VS Code's **Source Control** panel, or run:

```bash
git add .
git commit -m "Prepare ClaimSphere"
git push
```

If this is a new local repository, first connect it to the GitHub repository using GitHub's setup instructions. Do not commit `.env` files, passwords, API keys, or other secrets.

### 2. Import the repository into Vercel

1. Sign in to [Vercel](https://vercel.com/) with GitHub.
2. Select **Add New → Project**, then import the ClaimSphere repository.
3. Set **Root Directory** to `frontend`.
4. Use the Vite framework preset. Confirm the build command is `npm run build` and the output directory is `dist`.
5. Add this environment variable for the **Production** environment (and Preview too, if desired):

   | Name | Value |
   | --- | --- |
   | `VITE_DEMO_MODE` | `true` |

6. Select **Deploy**. When the deployment finishes, open the Vercel URL and test the demo sign-in.

The Vercel configuration in `frontend/vercel.json` also supports direct navigation to frontend routes. After connecting GitHub, new pushes to the connected branch trigger deployments automatically.

Vercel's free Hobby plan has eligibility and usage limits; review its current terms, especially before using the site for client or commercial purposes. The deployed demo keeps each visitor's data in that visitor's browser, so it is not a shared multi-user claims system.

### Optional: connect a separately hosted backend

For shared live data, deploy and configure the backend services separately. Then set `VITE_DEMO_MODE` to `false` and set `VITE_API_BASE_URL` to the backend's public HTTPS API URL in Vercel. Configure the backend to allow requests from your Vercel domain and use durable cloud storage for documents.

Any variable beginning with `VITE_` is included in public frontend code. Use these variables only for public configuration, such as an API URL—never put credentials or private keys in them.

## Frontend source structure

The React frontend is written in JavaScript and JSX. Its source is organized by application responsibility and user-facing feature:

```text
frontend/src/
├── app/
│   └── App.jsx                 Routes and application providers
├── api/                        API client and demo data
├── components/                 Shared UI components
├── context/                    Authentication and toast contexts
├── features/
│   ├── admin/pages/
│   ├── auth/pages/
│   ├── hospital/pages/
│   ├── notifications/pages/
│   ├── patient/pages/
│   └── reviewer/pages/
├── styles/
│   └── index.css               Global styles
├── test/                       Frontend tests and test setup
├── utils/                      Shared formatting and sorting helpers
└── main.jsx                    Browser entry point
```

Keep feature-specific screens in their matching `features/<name>/pages/` directory. Put reusable interface elements in `components/`, cross-feature data access in `api/`, and shared helpers in `utils/`.

## Repository overview

```text
frontend/       React web application and Vercel configuration
backend/        Spring Boot services
ai-service/     FastAPI AI service
database/       Database migrations
docker-compose.yml
```

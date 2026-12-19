# ClaimSphere - Healthcare Insurance Claims Management

![Project Status](https://img.shields.io/badge/Project-Demo-success)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3-6DB33F?logo=springboot&logoColor=white)
![Python](https://img.shields.io/badge/Python-FastAPI-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)

A modern healthcare insurance claims management platform designed to simplify claim submission, review, approval, and tracking. ClaimSphere provides a unified interface for patients, hospitals, reviewers, and administrators.

## Live Demo

[![Live Demo](https://img.shields.io/badge/View_Live_Application-Visit_ClaimSphere-2563EB?style=for-the-badge)](https://claim-sphere.vercel.app/login)

## Table of Contents

- [About the Project](#about-the-project)
- [Features](#features)
- [User Roles](#user-roles)
- [Application Workflow](#application-workflow)
- [Technologies Used](#technologies-used)
- [AI and Machine Learning](#ai-and-machine-learning)
- [Deployment and DevOps](#deployment-and-devops)
- [Demo Credentials](#demo-credentials)
- [Project Structure](#project-structure)
- [Future Enhancements](#future-enhancements)

## About the Project

ClaimSphere is a healthcare insurance claims management demo that brings different healthcare users together on one platform.

It helps users manage insurance claims, process documents, review submissions, and monitor claim status through role-based dashboards.

## Features

- **Role-Based Authentication:** Separate access for patients, hospitals, reviewers, and administrators.
- **Claim Management:** Submit, manage, and track insurance claims.
- **Claim Review:** Review and process submitted claims.
- **Document Management:** Handle healthcare and insurance documents.
- **AI Integration:** Support document processing and intelligent claim analysis.
- **Analytics Dashboard:** Visualize claim information and reports.
- **Responsive UI:** User-friendly interface for different screen sizes.
- **API Integration:** Communication between frontend and backend services.

## User Roles

| Role | Responsibilities |
|---|---|
| Patient | Submit and track insurance claims |
| Hospital | Manage patient claim submissions |
| Reviewer | Review and process claims |
| Administrator | Monitor and manage platform activities |

## Application Workflow

```mermaid
flowchart TD
    A[User Login] --> B{User Role}
    B --> C[Patient Dashboard]
    B --> D[Hospital Dashboard]
    B --> E[Reviewer Dashboard]
    B --> F[Admin Dashboard]
    C --> G[Claim Submission]
    D --> G
    G --> H[Document Processing]
    H --> I[Claim Review]
    I --> J[Claim Status Update]
    J --> K[Dashboard and Reports]
```

## Technologies Used

### Frontend
- React 18
- JavaScript
- Vite 6
- Tailwind CSS 3
- React Router
- Recharts
- Axios
- Lucide React

### Backend
- Java 21
- Spring Boot 3.3
- Spring Cloud
- Spring Security
- JWT Authentication
- Spring Data JPA
- Hibernate
- Maven
- Flyway
- Springdoc OpenAPI

### Database and Messaging
- PostgreSQL 16
- Apache Kafka 3.8

### AI and Machine Learning
- Python
- FastAPI
- PaddleOCR
- PaddlePaddle
- Hugging Face Transformers
- PyTorch
- XGBoost
- SHAP
- Scikit-learn
- NumPy and Pandas

### Document Storage
- MinIO
- AWS S3 SDK
- Azure Blob Storage SDK

### Deployment and DevOps
- Docker
- Docker Compose
- Kubernetes
- Helm
- GitHub Actions
- Prometheus
- Grafana
- Vercel

## AI and Machine Learning

The project includes an AI service designed to support intelligent document processing and analysis.

- **OCR:** Extract text from uploaded documents using PaddleOCR.
- **Machine Learning:** XGBoost and Scikit-learn for predictive analysis.
- **NLP:** Transformers for language-based document processing.
- **Explainable AI:** SHAP to help explain model predictions.
- **API Service:** FastAPI to expose AI capabilities.

## Deployment and DevOps

- Frontend deployed using Vercel.
- Docker and Docker Compose configurations for containerization.
- Kubernetes manifests and Helm for orchestration.
- GitHub Actions for CI/CD workflows.
- Prometheus and Grafana for monitoring.

## Demo Credentials

All demo accounts use the following password:

`ClaimSphere@2026`

| Role | Email |
|---|---|
| Patient | patient@claimsphere.io |
| Patient | patient.maya@claimsphere.io |
| Hospital | hospital@claimsphere.io |
| Hospital | hospital.valley@claimsphere.io |
| Reviewer | reviewer@claimsphere.io |
| Administrator | admin@claimsphere.io |

## Project Structure

```text
ClaimSphere/
│
├── frontend/
├── backend/
├── ai-service/
├── docker/
├── kubernetes/
├── helm/
└── README.md
```

## Future Enhancements

- Complete live backend integration.
- Production database connectivity.
- Advanced AI-based claim analysis.
- Real-time claim status notifications.
- Cloud-based document storage.
- Enhanced security and automated testing.

## Author

**Sunku Karthik**

GitHub: [SaiSumanthK01](https://github.com/SaiSumanthK01)

---

**ClaimSphere - Making healthcare insurance claim management simpler with modern technology and AI.**

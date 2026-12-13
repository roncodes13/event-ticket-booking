# Eventora — AI Development Log

**Project:** Event Ticket Booking System  
**Developer:** Mouqueer Anwar

> This document contains representative AI prompt examples and development notes. It is a curated log, not an original or complete export of AI conversations.

## 1. Project Planning and Architecture

**Representative prompt:**

"Help me plan a full-stack event ticket booking application using Django REST Framework, PostgreSQL, React and Tailwind CSS. Explain the project structure and development sequence."

**Development activity:**

- Planned the frontend and backend structure.
- Identified the responsibilities of the accounts, events and bookings applications.
- Planned the database and API integration.

## 2. Django Backend Development

**Representative prompt:**

"Guide me through creating a Django REST Framework backend for an event ticket booking system. Explain models, serializers, views and URL configuration."

**Development activity:**

- Created Django applications.
- Implemented models and serializers.
- Configured API views and URL routes.
- Resolved backend configuration issues.

## 3. Database Configuration

**Representative prompt:**

"Help me configure PostgreSQL with Django and troubleshoot database connection and migration errors."

**Development activity:**

- Configured PostgreSQL.
- Connected the backend to the database.
- Worked through migration and database connection issues.
- Configured the production database using Neon.

## 4. Authentication and Authorization

**Representative prompt:**

"Help me implement JWT authentication in Django REST Framework with customer and admin roles. Explain how to protect API endpoints."

**Development activity:**

- Implemented customer registration and login.
- Configured JWT authentication.
- Added role-based permissions.
- Tested customer and administrator access restrictions.

## 5. Event Booking and Cancellation

**Representative prompt:**

"Help me implement ticket booking and cancellation logic. Available seats should decrease after booking and be restored after cancellation. Prevent invalid quantities and duplicate cancellations."

**Development activity:**

- Implemented booking creation.
- Added ticket quantity validation.
- Calculated booking totals on the backend.
- Implemented cancellation and seat restoration.
- Tested booking and cancellation workflows.

## 6. React Frontend Development

**Representative prompt:**

"Help me build a modern responsive React frontend for my Django event booking API. Include event listings, authentication, booking and an admin dashboard."

**Development activity:**

- Developed the React application.
- Integrated frontend components with backend APIs.
- Implemented login and registration pages.
- Developed customer booking pages and administrative interfaces.
- Improved responsive layouts and user interactions.

## 7. Deployment and Troubleshooting

**Representative prompt:**

"Guide me through deploying my Django backend on Render, PostgreSQL on Neon and React frontend on Vercel. Help troubleshoot deployment and API connection problems."

**Development activity:**

- Configured production environment variables.
- Deployed the Django backend.
- Connected the production database.
- Deployed the React frontend.
- Resolved API connectivity and frontend routing issues.

## 8. Testing and Verification

**Representative prompt:**

"Help me create a practical checklist to verify customer authentication, admin permissions, event management, ticket booking, cancellation and seat restoration."

**Development activity:**

- Tested customer registration and login.
- Verified administrative restrictions.
- Tested event management.
- Verified booking and cancellation behaviour.
- Checked the application on desktop and mobile.

## Reflection

AI tools helped accelerate development and made it easier to understand unfamiliar implementation details. They were particularly useful for troubleshooting, understanding Django REST Framework, integrating APIs and improving the frontend.

I learned that AI-generated code still requires careful review and testing. I used the suggestions as development assistance and verified important workflows in the running application.

The prompts above are representative examples, not verbatim conversation transcripts.

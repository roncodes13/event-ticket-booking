# Eventora — Event Ticket Booking System

A full-stack event ticket booking platform built with **React, Django REST Framework and PostgreSQL**. Eventora allows customers to explore events, book tickets, manage reservations and cancel bookings, while administrators manage event listings and availability.

## Live Application

- **Frontend:** https://event-ticket-booking-ruddy.vercel.app/
- **Backend API:** https://event-ticket-booking-pd6l.onrender.com/
- **GitHub:** https://github.com/roncodes13/event-ticket-booking

## Features

### Customer Features

- Customer registration and login.
- JWT-based authentication.
- Browse available events.
- Search and filter events.
- Select ticket quantities.
- Book event tickets.
- View personal booking history.
- Cancel confirmed bookings.
- Modern cancellation confirmation modal.
- Responsive interface for desktop and mobile.

### Admin Features

- Secure admin authentication.
- Admin-only dashboard.
- Create new events.
- Update event details.
- Delete events.
- Manage event availability.
- Role-based access control.

### Booking and Validation

- Validate ticket quantities.
- Prevent bookings exceeding available seats.
- Calculate booking totals on the backend.
- Automatically decrease available seats after booking.
- Restore seats after successful cancellation.
- Prevent duplicate cancellations.
- Restrict customers to their own bookings.

## Technology Stack

| Layer            | Technologies          |
| ---------------- | --------------------- |
| Frontend         | React, JavaScript     |
| Styling          | Tailwind CSS          |
| Build Tool       | Vite                  |
| Icons            | Lucide React          |
| Routing          | React Router          |
| Backend          | Python, Django        |
| API              | Django REST Framework |
| Authentication   | Simple JWT            |
| Database         | PostgreSQL            |
| Database Hosting | Neon                  |
| Backend Hosting  | Render                |
| Frontend Hosting | Vercel                |
| Version Control  | Git, GitHub           |

## Architecture

```text
                 CUSTOMER / ADMIN
                         |
                         v
                 React Frontend
                   (Vite + React)
                         |
                    REST API
                         |
                         v
                 Django REST API
                         |
              JWT Authentication
                         |
                         v
                    PostgreSQL
                      (Neon)
```

## Project Structure

```text
event-ticket-booking/
│
├── backend/
│   ├── accounts/
│   │   ├── management/
│   │   ├── migrations/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── backends.py
│   │
│   ├── events/
│   ├── bookings/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vercel.json
│
└── .gitignore
```

## Getting Started

### Prerequisites

- Python 3.11 or later
- Node.js and npm
- PostgreSQL database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/roncodes13/event-ticket-booking.git

cd event-ticket-booking
```

### 2. Backend Setup

```bash
cd backend

python -m venv venv
```

Activate the virtual environment.

Windows PowerShell:

```powershell
..\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Environment Variables

Create a `.env` file in the project root.

Configure the following variables:

```env
DJANGO_SECRET_KEY=your_secret_key
DEBUG=True

ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=your_database_host
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://localhost:5173
CSRF_TRUSTED_ORIGINS=http://localhost:5173
```

Never commit your `.env` file or expose database credentials.

### 4. Run Database Migrations

```bash
python manage.py migrate
```

### 5. Start the Backend Server

```bash
python manage.py runserver
```

Backend runs at:

http://127.0.0.1:8000/

### 6. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Frontend runs at:

http://localhost:5173/

## API Endpoints

Base URL:

```text
/api/
```

### Authentication

| Method | Endpoint                   | Description                    |
| ------ | -------------------------- | ------------------------------ |
| POST   | `/accounts/register/`      | Register a customer            |
| POST   | `/accounts/login/`         | Login and obtain JWT tokens    |
| POST   | `/accounts/token/refresh/` | Refresh access token           |
| GET    | `/accounts/profile/`       | Get authenticated user profile |

### Events

| Method    | Endpoint        | Access               |
| --------- | --------------- | -------------------- |
| GET       | `/events/`      | Public               |
| POST      | `/events/`      | Admin                |
| GET       | `/events/{id}/` | As configured by API |
| PUT/PATCH | `/events/{id}/` | Admin                |
| DELETE    | `/events/{id}/` | Admin                |

### Bookings

| Method | Endpoint                 | Description                            |
| ------ | ------------------------ | -------------------------------------- |
| GET    | `/bookings/`             | Retrieve authenticated user's bookings |
| POST   | `/bookings/`             | Create a booking                       |
| POST   | `/bookings/{id}/cancel/` | Cancel a booking                       |

Protected endpoints require a JWT access token:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Security

- JWT authentication.
- Custom user model with customer and admin roles.
- Role-based permissions.
- Password validation.
- Protected administrative operations.
- User-specific booking access.
- Server-side booking price calculation.
- Transaction-based seat availability updates.

## Deployment

The application is deployed using:

- **Vercel:** React frontend.
- **Render:** Django REST API.
- **Neon:** PostgreSQL database.

Production credentials and environment variables are configured through the hosting providers rather than committed to GitHub.

## Testing

The following production workflows have been manually verified:

- Customer registration and login.
- Admin authentication.
- Event creation and listing.
- Ticket booking.
- Booking cancellation.
- Seat restoration after cancellation.
- Customer restrictions on administrative operations.
- Responsive dashboard access.

Automated test coverage and a formal TDD commit sequence should be documented separately once verified.

## Future Improvements

- Payment gateway integration.
- Automated backend test suite.
- Email booking confirmations.
- Event image uploads.
- Booking receipts and downloadable tickets.
- Improved event analytics for administrators.

## Author

**Mouqueer Anwar**

GitHub: https://github.com/roncodes13

---

Built as a full-stack event ticket booking system using modern web technologies.

# StayFinder Backend

A Node.js + Express + TypeScript REST API for a property booking platform (like Airbnb). Uses MongoDB via Prisma ORM.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **ORM:** Prisma
- **Database:** MongoDB
- **Auth:** JWT (access + refresh tokens via HTTP-only cookies)
- **AI:** Google Generative AI (Gemini), OpenAI, Pinecone (vector search)
- **Cron:** node-cron (auto-cancel/complete expired bookings)

---

## Prerequisites

- Node.js >= 18
- MongoDB instance (local or Atlas)
- npm

---

## Setup Instructions

### 1. Clone & Install

```bash
cd backend
npm install
```

### 2. Environment Variables

Create a `.env` file in the `backend/` folder:

```env
DATABASE_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>
ACCESS_TOKEN_SECRET=your_access_secret
REFRESH_TOKEN_SECRET=your_refresh_secret
PORT=3000
```

### 3. Generate Prisma Client

```bash
npx prisma generate
```

### 4. Seed the Database (optional)

```bash
npx prisma db seed
```

### 5. Run in Development

```bash
npm run dev
```

Server starts at `http://localhost:3000`.

### 6. Build for Production

```bash
npm run build
npm start
```

---

## API Routes

All routes are prefixed with `/api`.

| Prefix              | Description                                               |
| ------------------- | --------------------------------------------------------- |
| `/api/auth`         | Register, login, logout, refresh token, profile, password |
| `/api/property`     | CRUD for properties                                       |
| `/api/availability` | Property availability management                          |
| `/api/booking`      | Create, cancel, complete, list bookings                   |
| `/api/reviews`      | Property reviews                                          |
| `/api/favorite`     | Favorite properties                                       |
| `/api/search`       | Search with AI-powered parsing                            |

### Health Check

```
GET /health
```

---

## Project Structure

```
backend/
├── server.ts                  # Entry point
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed script
├── src/
│   ├── config/                # App configuration
│   ├── event/                 # Event definitions (booking events)
│   ├── jobs/                  # Cron jobs (auto-complete bookings)
│   ├── listener/              # Event listeners (booking lifecycle)
│   ├── middleware/             # Auth middleware (JWT verification)
│   ├── modules/
│   │   ├── auth/              # Authentication (register, login, JWT)
│   │   ├── availability/      # Property availability
│   │   ├── booking/           # Booking CRUD
│   │   ├── favirote/          # Favorites
│   │   ├── property/          # Property CRUD
│   │   ├── reviews/           # Review system
│   │   └── search/            # AI-powered search
│   ├── routes/
│   │   └── main.routes.ts     # Route aggregator
│   └── utils/                 # DB connect, Gemini, cron helpers
├── package.json
└── tsconfig.json
```

---

## Database Schema

See the full schema in [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma).

### Models

#### User

| Field     | Type     | Notes               |
| --------- | -------- | ------------------- |
| id        | ObjectId | Primary key         |
| name      | String   |                     |
| email     | String   | Unique              |
| password  | String   | Bcrypt hashed       |
| phone     | String?  | Optional            |
| avatarUrl | String?  | Optional            |
| role      | Role     | USER / HOST / ADMIN |

#### Property

| Field         | Type           | Notes                                            |
| ------------- | -------------- | ------------------------------------------------ |
| id            | ObjectId       | Primary key                                      |
| title         | String         |                                                  |
| description   | String         |                                                  |
| price         | Float          | Per night per capacity unit                      |
| country       | String         | Default: India                                   |
| state, city   | String         |                                                  |
| address       | String?        |                                                  |
| lat, lng      | Float?         | Geo-coordinates                                  |
| capacity      | Int            | Max guests                                       |
| bedrooms      | Int            |                                                  |
| bathrooms     | Int            |                                                  |
| images        | String[]       |                                                  |
| amenities     | String[]       |                                                  |
| status        | PropertyStatus | PENDING / ACTIVE / INACTIVE / REJECTED / DELETED |
| averageRating | Float          | Computed from reviews                            |
| reviewCount   | Int            |                                                  |
| ownerId       | ObjectId       | FK → User                                        |

#### Booking

| Field      | Type          | Notes                                       |
| ---------- | ------------- | ------------------------------------------- |
| id         | ObjectId      | Primary key                                 |
| startDate  | DateTime      |                                             |
| endDate    | DateTime      |                                             |
| totalPrice | Float         | price × days × capacity                     |
| status     | BookingStatus | PENDING / CONFIRMED / CANCELLED / COMPLETED |
| capacity   | Int           | Guests booked                               |
| userId     | ObjectId      | FK → User                                   |
| propertyId | ObjectId      | FK → Property                               |

#### Review

| Field      | Type         | Notes                                  |
| ---------- | ------------ | -------------------------------------- |
| id         | ObjectId     | Primary key                            |
| rating     | Int          |                                        |
| comment    | String       |                                        |
| status     | ReviewStatus | PUBLISHED / PENDING / HIDDEN / FLAGGED |
| userId     | ObjectId     | FK → User                              |
| propertyId | ObjectId     | FK → Property                          |
| bookingId  | ObjectId     | Unique — one review per booking        |

#### Favorite

| Field      | Type     | Notes                         |
| ---------- | -------- | ----------------------------- |
| id         | ObjectId | Primary key                   |
| userId     | ObjectId | FK → User                     |
| propertyId | ObjectId | Unique per user-property pair |

#### Message

| Field      | Type     | Notes       |
| ---------- | -------- | ----------- |
| id         | ObjectId | Primary key |
| content    | String   |             |
| senderId   | ObjectId | FK → User   |
| receiverId | ObjectId | FK → User   |

#### PropertyAvailability

| Field      | Type     | Notes         |
| ---------- | -------- | ------------- |
| id         | ObjectId | Primary key   |
| propertyId | ObjectId | FK → Property |
| startTime  | DateTime | Block start   |
| endTime    | DateTime | Block end     |
| isBlocked  | Boolean  | Default: true |

### Enums

- **Role:** USER, HOST, ADMIN
- **PropertyStatus:** PENDING, ACTIVE, INACTIVE, REJECTED, DELETED
- **BookingStatus:** PENDING, CONFIRMED, CANCELLED, COMPLETED
- **ReviewStatus:** PUBLISHED, PENDING, HIDDEN, FLAGGED

### Relationships

```
User  1──* Property       (owner)
User  1──* Booking
User  1──* Review
User  1──* Favorite
User  1──* Message        (sent & received)

Property 1──* Booking
Property 1──* Review
Property 1──* Favorite
Property 1──* PropertyAvailability

Booking  1──1 Review       (one review per booking)
```

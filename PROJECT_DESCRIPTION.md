# Navio - Comprehensive Ride-Sharing & Vehicle Rental Platform

## Project Overview

**Navio** is a full-featured, multi-purpose transportation platform built with **NestJS** (Node.js/TypeScript) backend. It combines ride-sharing, vehicle rental, group ride coordination, and community features into a single comprehensive application. The platform serves as a marketplace connecting drivers, passengers, vehicle owners, and renters.

---

## Technology Stack

### Backend Framework
- **NestJS** (v11.0.1) - Progressive Node.js framework
- **TypeScript** - Type-safe development
- **TypeORM** (v0.3.28) - Object-Relational Mapping
- **PostgreSQL** - Primary database
- **Swagger/OpenAPI** - API documentation

### Authentication & Security
- **JWT (JSON Web Tokens)** - Token-based authentication
- **Passport.js** - Authentication middleware
- **OAuth 2.0** - Social login (Google, Facebook, Apple)
- **bcrypt** - Password hashing
- **Email Verification** - Account verification system
- **Password Reset** - Secure password recovery

### Additional Services
- **Nodemailer** - Email service
- **Axios** - HTTP client
- **Maps Integration** - Location services

---

## Core Features & Modules

### 1. **Authentication & User Management** 🔐

#### User Registration & Login
- **Email/Password Registration** with email verification
- **Social OAuth Login**:
  - Google Sign-In
  - Facebook Login
  - Apple Sign-In
- **Email Verification** - Token-based verification system
- **Password Reset** - Secure token-based password recovery
- **Resend Verification** - Re-send verification emails
- **Refresh Token System** - Secure token refresh mechanism
- **Logout** - Single device and all devices logout

#### User Profile
- User profile management
- Email verification status
- Account activation/deactivation
- Provider tracking (email, google, facebook, apple)

#### User Entity Fields
- UUID-based user IDs
- Email (unique)
- Password (hashed, nullable for OAuth users)
- First name, Last name
- Phone number
- Email verification status
- Password reset tokens
- Account active status
- Provider information (email/google/facebook/apple)

---

### 2. **Vehicle Management** 🚗

#### Vehicle Registration
Users can register multiple vehicles with detailed information:
- **Vehicle Details**:
  - Make (Brand: Toyota, Honda, etc.)
  - Model (Camry, Civic, etc.)
  - Year
  - License Plate (unique)
  - Vehicle Type (13 types supported):
    - Sedan, SUV, Hatchback, Coupe, Convertible
    - Wagon, Van, Truck, Lorry, Pickup
    - Motorcycle, Bus, Minibus
  - Color
  - Total Seats
  - VIN (Vehicle Identification Number)
- **Vehicle Status** - Active/Inactive
- **User Association** - Each vehicle linked to owner

#### Vehicle Operations
- Create, update, delete vehicles
- View all user vehicles
- Activate/deactivate vehicles
- Vehicle validation before ride creation

---

### 3. **Ride Sharing System** 🚙

#### Driver Features (Creating Rides)

**Ride Creation**
- **Route Information**:
  - Start location (name, latitude, longitude)
  - End location (name, latitude, longitude)
  - Route coordinates (JSON array for path)
- **Ride Details**:
  - Available seats
  - Price per seat
  - Departure date and time
  - Additional notes/instructions
- **Vehicle Selection** - Must select from registered vehicles
- **Status Management**:
  - Scheduled
  - Active
  - Completed
  - Cancelled

**Ride Management**
- View all rides created by driver
- Update ride status
- Cancel rides
- View ride requests from passengers

#### Passenger Features (Requesting Rides)

**Ride Search**
- Search available rides by:
  - Start location
  - End location
  - Date range
  - Available seats
  - Price range

**Ride Requests**
- Request seats on available rides
- **Request Features**:
  - Number of seats requested
  - Offer price (can negotiate)
  - Route change requests
  - Alternative pickup location (lat/lng)
  - Additional notes/messages
- **Request Status**:
  - Pending
  - Negotiating
  - Approved
  - Rejected
  - Cancelled

**Request Management**
- View all ride requests
- Accept/reject requests (driver)
- Cancel requests (passenger)
- Negotiate price and route

---

### 4. **Passenger Posts** 📝

#### Reverse Ride Matching
Passengers can post their travel needs, and drivers can respond:

**Passenger Post Creation**
- **Origin & Destination**:
  - Origin name, latitude, longitude
  - Destination name, latitude, longitude
- **Travel Details**:
  - Desired departure date/time
  - Number of seats needed
  - Maximum price willing to pay per seat
  - Description/notes
- **Post Status**:
  - Open
  - Matched
  - In Progress
  - Completed
  - Cancelled

**Driver Requests on Passenger Posts**
- Drivers can respond to passenger posts
- **Driver Request Features**:
  - Link to existing ride or create new
  - Price per seat offered
  - Message to passenger
  - Route change suggestions
  - Alternative pickup locations
- **Request Status**:
  - Pending
  - Negotiating
  - Accepted
  - Rejected
  - Cancelled

**Post Management**
- View all passenger posts
- View my passenger posts
- Accept/reject driver requests
- Cancel posts

---

### 5. **Group Rides** 👥

#### Collaborative Ride Sharing
Organize group trips where multiple people share costs:

**Group Ride Post Creation**
- **Route Information**:
  - Origin and destination (name, coordinates)
  - Departure date/time
- **Group Details**:
  - Number of people needed
  - Current people joined (starts at 1 - organizer)
  - Estimated total cost
  - Description
- **Vehicle Integration**:
  - Can link to hired vehicle (rental)
- **Status**:
  - Open
  - Full
  - In Progress
  - Completed
  - Cancelled

**Participation**
- Join group rides
- View all group rides
- View my organized group rides
- View my participations
- Leave group rides
- Organizer can approve/reject participants

**Group Ride Management**
- Organizer controls participant approval
- Automatic status update when full
- Cost sharing calculations

---

### 6. **Vehicle Rentals** 🚘

#### Peer-to-Peer Vehicle Rental Marketplace

**Rental Listing Creation**
- **Vehicle Selection** - Link to registered vehicle
- **Pricing**:
  - Price per period
  - Rental period type:
    - Hourly
    - Daily
    - Weekly
    - Monthly
- **Location**:
  - Pickup location name
  - Pickup coordinates (latitude, longitude)
- **Description** - Additional details
- **Status**:
  - Available
  - Rented
  - Unavailable

**Rental Booking System**
- **Booking Creation**:
  - Select rental listing
  - Start date/time
  - End date/time
  - Number of periods
  - Total price calculation
- **Booking Status**:
  - Pending
  - Confirmed
  - Active
  - Completed
  - Cancelled

**Rental Management**
- View all available rentals
- View my rental listings
- View my bookings
- Confirm bookings (owner)
- Cancel bookings (owner or renter)
- Remove rental listings

---

### 7. **Reviews System** ⭐

#### Multi-Type Review System
Comprehensive review system for different interaction types:

**Review Types**
- Driver to Passenger
- Passenger to Driver
- Renter to Owner
- Owner to Renter
- Organizer to Participant
- Participant to Organizer

**Review Features**
- **Rating** - 1 to 5 stars
- **Comments** - Text feedback
- **Entity Linking** - Link to related ride/booking
- **Unique Reviews** - One review per interaction type per entity
- **Review History** - Track all reviews given/received

**Review Management**
- Create reviews
- View user reviews
- View reviews for specific rides/bookings
- Calculate average ratings

---

### 8. **Trust Ratings** 🤝

#### Trustworthiness Scoring
Separate from reviews, focuses on trustworthiness:

**Trust Rating Features**
- **Rating** - 1 to 5 trust score
- **Comments** - Trust-related feedback
- **Ride Association** - Linked to specific ride
- **Unique Ratings** - One rating per ride per user
- **Bidirectional** - Both parties can rate each other

**Trust Rating Management**
- Create trust ratings after rides
- View user trust ratings
- Calculate average trust scores
- Display trustworthiness indicators

---

### 9. **Negotiations System** 💬

#### Price & Route Negotiation
Track negotiation history for ride requests:

**Negotiation Types**
- Ride Request negotiations
- Driver Request negotiations

**Negotiation Actions**
- Initial Offer
- Counter Offer
- Accepted
- Rejected

**Negotiation Features**
- **Price Negotiation** - Track price changes
- **Route Changes** - Request alternative pickup locations
- **Alternative Pickup** - Specify new coordinates
- **Messages** - Communication notes
- **History Tracking** - Complete negotiation timeline

**Negotiation Management**
- Create negotiation entries
- View negotiation history
- Track offer/counter-offer flow
- Finalize agreements

---

### 10. **Location Tracking** 📍

#### Real-Time Location Services
Track locations during active rides:

**Location Tracking Features**
- **Ride Association** - Link to active ride
- **User Tracking** - Track specific user location
- **Location Data**:
  - Latitude, Longitude
  - Speed (km/h)
  - Bearing/Heading (degrees)
  - Accuracy (meters)
- **Timestamp** - Precise location time
- **Real-Time Updates** - Continuous location updates

**Use Cases**
- Live ride tracking
- Route verification
- Safety monitoring
- ETA calculations
- Location history

---

### 11. **Favorites System** ❤️

#### User Favorites
Save favorite users for quick access:

**Favorite Features**
- Add users to favorites
- Remove from favorites
- View favorite users list
- Unique favorites (one per user pair)

**Use Cases**
- Quick access to trusted drivers/passengers
- Preferred user list
- Frequent travel partners

---

### 12. **Forum/Community** 💬

#### Community Discussion Platform
Full-featured forum system for community engagement:

**Forum Categories**
- Category management
- Category-based post organization
- View all categories
- Category details

**Forum Posts**
- **Post Creation**:
  - Title
  - Content (text)
  - Category assignment
  - Author information
- **Post Status**:
  - Active
  - Pinned
  - Locked
  - Archived
- **Post Metrics**:
  - View count
  - Likes count
  - Comments count
- **Post Management**:
  - Create, update, delete posts
  - View posts by category
  - Filter by status
  - Increment view count

**Comments System**
- **Comment Features**:
  - Comment on posts
  - Reply to comments (nested)
  - Edit comments
  - Delete comments
- **Comment Management**:
  - View all comments for a post
  - Update comments
  - Delete comments

**Likes System**
- Like/unlike posts
- Like/unlike comments
- Check like status
- Like count tracking

**Forum Features**
- Public access (some endpoints)
- Authenticated posting
- Author-based permissions
- Rich content support

---

### 13. **Dashboard** 📊

#### User Statistics & Analytics
Personalized dashboards for different user roles:

**Rider Dashboard**
- Ride statistics
- Earnings summary
- Active rides
- Completed rides
- Ratings received

**Passenger Dashboard**
- Trip history
- Upcoming rides
- Reviews given/received
- Favorite drivers
- Trust ratings

**Dashboard Features**
- Role-based statistics
- Performance metrics
- Activity summaries
- Quick access to key features

---

### 14. **Maps Integration** 🗺️

#### Location Services
- Geocoding services
- Route calculation
- Distance calculations
- Location search
- Map integration support

---

## Database Architecture

### Core Entities

1. **Users** - User accounts and profiles
2. **Vehicles** - Vehicle registrations
3. **Rides** - Driver-created rides
4. **Ride Requests** - Passenger requests for rides
5. **Passenger Posts** - Passenger travel needs
6. **Driver Requests** - Driver responses to passenger posts
7. **Group Ride Posts** - Group ride organization
8. **Group Ride Participants** - Group ride members
9. **Vehicle Rentals** - Rental listings
10. **Rental Bookings** - Rental reservations
11. **Reviews** - User reviews
12. **Trust Ratings** - Trustworthiness scores
13. **Negotiation History** - Negotiation tracking
14. **Location Tracks** - Location data
15. **Favorites** - User favorites
16. **Forum Categories** - Forum categories
17. **Forum Posts** - Forum posts
18. **Forum Comments** - Forum comments
19. **Forum Likes** - Forum likes
20. **Refresh Tokens** - JWT refresh tokens

### Relationships
- **One-to-Many**: User → Vehicles, Rides, Posts, etc.
- **Many-to-Many**: Group Rides ↔ Participants
- **Bidirectional**: Reviews, Trust Ratings
- **Cascading Deletes**: Proper cleanup on user deletion

---

## API Architecture

### RESTful API Design
- **RESTful endpoints** for all resources
- **HTTP methods**: GET, POST, PATCH, DELETE
- **Status codes**: Proper HTTP status responses
- **Error handling**: Comprehensive error responses

### Authentication
- **JWT Bearer Token** authentication
- **Public endpoints** - Marked with @Public decorator
- **Protected endpoints** - Require JWT authentication
- **Role-based access** - User-specific data access

### API Documentation
- **Swagger/OpenAPI** documentation
- **Interactive API explorer** at `/api`
- **Request/Response schemas**
- **Authentication examples**

### API Endpoints Structure

```
/auth/*              - Authentication endpoints
/users/*             - User management
/vehicles/*          - Vehicle management
/rides/*             - Ride sharing
/ride-requests/*     - Ride request management
/passenger-posts/*   - Passenger posts
/driver-requests/*   - Driver requests
/group-rides/*       - Group rides
/vehicle-rentals/*   - Vehicle rentals
/reviews/*           - Reviews
/trust-ratings/*     - Trust ratings
/negotiations/*     - Negotiations
/location-tracking/* - Location services
/favorites/*         - Favorites
/forum/*             - Forum/Community
/dashboard/*         - Dashboard statistics
/maps/*              - Maps services
```

---

## Security Features

### Authentication Security
- **Password Hashing** - bcrypt with salt rounds
- **JWT Tokens** - Secure token generation
- **Refresh Tokens** - Secure token refresh
- **Token Revocation** - Logout functionality
- **Email Verification** - Account verification
- **Password Reset** - Secure token-based reset

### Authorization
- **JWT Guards** - Route protection
- **User Context** - Request user injection
- **Ownership Validation** - User-specific data access
- **Public Routes** - Explicit public access

### Data Security
- **Input Validation** - class-validator DTOs
- **SQL Injection Prevention** - TypeORM parameterized queries
- **XSS Prevention** - Input sanitization
- **CORS Configuration** - Cross-origin protection

---

## Frontend UI Requirements

Based on the comprehensive backend analysis, here are the **frontend UI components and pages** needed:

### 1. **Authentication Pages**
- Login page (email/password + social login buttons)
- Registration page with email verification
- Email verification page
- Password reset request page
- Password reset confirmation page
- OAuth callback handler

### 2. **User Profile Pages**
- Profile view/edit page
- Account settings
- Email verification status
- Change password

### 3. **Vehicle Management Pages**
- Vehicle list page
- Add/Edit vehicle form
- Vehicle details page

### 4. **Ride Sharing Pages**
- **Driver Side**:
  - Create ride form
  - My rides list
  - Ride details page
  - Ride requests management
  - Ride status updates
- **Passenger Side**:
  - Search rides page (with map)
  - Ride details view
  - Create ride request form
  - My ride requests
  - Negotiation interface

### 5. **Passenger Posts Pages**
- Create passenger post form
- Passenger posts list
- Post details page
- Driver request management
- Accept/reject requests interface

### 6. **Group Rides Pages**
- Create group ride post
- Group rides list
- Group ride details
- Join/leave interface
- Participant management (organizer)

### 7. **Vehicle Rentals Pages**
- Rental listings page
- Create rental listing form
- Rental details page
- Booking form
- My rentals page
- My bookings page
- Booking management

### 8. **Reviews & Ratings Pages**
- Create review form
- User reviews page
- Trust ratings page
- Rating history

### 9. **Negotiations Pages**
- Negotiation interface
- Offer/counter-offer form
- Negotiation history timeline

### 10. **Location Tracking Pages**
- Live tracking map
- Location history
- Real-time ride tracking

### 11. **Favorites Pages**
- Favorites list
- Add/remove favorites

### 12. **Forum Pages**
- Forum home (categories)
- Category view
- Post list
- Post detail page
- Create/edit post
- Comments section
- Like functionality

### 13. **Dashboard Pages**
- Rider dashboard
- Passenger dashboard
- Statistics charts
- Activity feed

### 14. **Common Components**
- Navigation bar
- Sidebar menu
- Map component (integrated)
- Search filters
- Status badges
- Rating display
- User cards
- Notification system
- Loading states
- Error handling

---

## Key User Flows

### Driver Flow
1. Register/Login → Verify Email
2. Add Vehicle(s)
3. Create Ride or Respond to Passenger Post
4. Manage Ride Requests
5. Negotiate (if needed)
6. Accept Requests
7. Update Ride Status (Active → Completed)
8. Receive Reviews & Trust Ratings

### Passenger Flow
1. Register/Login → Verify Email
2. Search Rides OR Create Passenger Post
3. Request Ride OR Wait for Driver Requests
4. Negotiate (if needed)
5. Confirm Ride
6. Track Location (during ride)
7. Complete Ride
8. Leave Review & Trust Rating

### Renter Flow
1. Register/Login
2. Browse Vehicle Rentals
3. Create Booking
4. Confirm Booking (owner)
5. Complete Rental
6. Leave Review

### Owner Flow
1. Register/Login
2. Add Vehicle
3. Create Rental Listing
4. Manage Bookings
5. Confirm/Cancel Bookings
6. Receive Reviews

### Group Ride Flow
1. Create Group Ride Post
2. Others Join
3. Organizer Approves Participants
4. Coordinate Trip
5. Complete & Review

---

## Technical Highlights

### Code Quality
- **TypeScript** - Full type safety
- **Modular Architecture** - Feature-based modules
- **DTOs** - Data Transfer Objects for validation
- **Entities** - TypeORM entities with relationships
- **Services** - Business logic separation
- **Controllers** - API endpoint handlers
- **Guards** - Authentication/Authorization
- **Decorators** - Custom decorators for user context

### Best Practices
- **Dependency Injection** - NestJS DI container
- **Configuration Management** - Environment-based config
- **Error Handling** - Comprehensive error responses
- **Validation** - Input validation with class-validator
- **API Documentation** - Swagger integration
- **Database Migrations** - TypeORM migrations support
- **Logging** - Development logging enabled

---

## Environment Configuration

Required environment variables:
- `DB_HOST` - Database host
- `DB_PORT` - Database port
- `DB_USERNAME` - Database username
- `DB_PASSWORD` - Database password
- `DB_NAME` - Database name
- `JWT_SECRET` - JWT secret key
- `JWT_EXPIRATION` - JWT expiration time
- `REFRESH_TOKEN_SECRET` - Refresh token secret
- `REFRESH_TOKEN_EXPIRATION` - Refresh token expiration
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth secret
- `FACEBOOK_APP_ID` - Facebook app ID
- `FACEBOOK_APP_SECRET` - Facebook app secret
- `APPLE_CLIENT_ID` - Apple client ID
- `EMAIL_HOST` - SMTP host
- `EMAIL_PORT` - SMTP port
- `EMAIL_USER` - Email username
- `EMAIL_PASSWORD` - Email password
- `FRONTEND_URL` - Frontend application URL
- `NODE_ENV` - Environment (development/production)

---

## Summary

**Navio** is a comprehensive, production-ready ride-sharing and vehicle rental platform with:

✅ **14 Major Feature Modules**
✅ **20+ Database Entities**
✅ **100+ API Endpoints**
✅ **Multi-Authentication Methods** (Email, Google, Facebook, Apple)
✅ **Complex Business Logic** (Negotiations, Reviews, Trust Ratings)
✅ **Real-Time Features** (Location Tracking)
✅ **Community Features** (Forum)
✅ **Multiple User Roles** (Driver, Passenger, Owner, Renter, Organizer)
✅ **Comprehensive Security** (JWT, OAuth, Email Verification)
✅ **Full API Documentation** (Swagger)

The platform is designed to handle complex transportation scenarios including traditional ride-sharing, reverse matching (passenger posts), group coordination, vehicle rentals, and community engagement. The architecture is scalable, maintainable, and follows NestJS best practices.

---

## Next Steps for Frontend Development

1. **Choose Frontend Framework** (React, Vue, Angular, Next.js, etc.)
2. **Set up API Client** (Axios, Fetch, React Query, etc.)
3. **Implement Authentication Flow** (JWT storage, refresh tokens)
4. **Create UI Components** (Based on the pages listed above)
5. **Integrate Maps** (Google Maps, Mapbox, Leaflet)
6. **Real-Time Features** (WebSockets for location tracking)
7. **State Management** (Redux, Zustand, Context API)
8. **Routing** (React Router, Vue Router, etc.)
9. **Styling** (Tailwind CSS, Material-UI, Ant Design, etc.)
10. **Testing** (Jest, React Testing Library, etc.)

---

**Project Status**: Backend API is complete and ready for frontend integration.

**API Documentation**: Available at `http://localhost:3000/api` when server is running.

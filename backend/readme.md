# Terra & Thyme Backend

The Terra & Thyme backend is a REST API developed using Node.js, Express, TypeScript and PostgreSQL. It provides server-side functionality for user authentication, restaurant management, menu customisation, order processing, image management and administrative operations.

## Features

- User registration and login.
- User profile management.
- JWT authentication.
- Role-based authorisation.
- Restaurant information management.
- Category CRUD operations.
- Menu item CRUD operations.
- Sides and extras management.
- Menu item customisation.
- Image uploads and management.
- Payment method metadata management.
- Order placement and order history.
- Order status management.
- Sandbox payment integration.
- Admin dashboard statistics.
- Request validation and error handling.

## Technologies Used

- Node.js
- Express
- TypeScript
- PostgreSQL
- Neon
- node-postgres
- JSON Web Token (JWT)
- Multer
- Cloudinary
- Paystack (sandbox)
- Render


## Prerequisites

- Node.js
- npm
- PostgreSQL database
- Git

## Installation

Clone the repo 

git clone https://github.com/Karabo-Merinah/Restaurant-App.git

Navigate to the backend directory.

```bash
cd backend
```

Install the required dependencies.

```bash
npm install
```

## Environment Variables

Create a `.env` file using `.env.example` as a reference.

The environment configuration includes:

- Server port
- Database connection
- JWT secret
- Cloudinary configuration
- Sandbox payment configuration


## Database Setup

The application uses PostgreSQL hosted on Neon.

Run the SQL script located in:

```text
database/schema.sql
```

### Database Tables

| Table | Description |
| --- | --- |
| users | Stores customer and administrator accounts |
| restaurants | Stores restaurant information |
| categories | Stores menu categories |
| menu_items | Stores food items |
| sides | Stores meal side options |
| extras | Stores additional meal options |
| menu_item_sides | Links menu items to sides |
| menu_item_extras | Links menu items to extras |
| payment_methods | Stores payment method metadata |
| orders | Stores customer orders |
| order_items | Stores ordered food items |
| order_item_sides | Stores selected sides |
| order_item_extras | Stores selected extras |

## Running the Server

Start the development server:

```bash
npm run dev
```

The default local API URL is:

```text
http://localhost:5000/api
```

## Building the Backend

Compile the TypeScript source code:

```bash
npm run build
```

## API Overview

| Resource | Description |
| --- | --- |
| Authentication | Registration, login and profile management |
| Restaurant | Restaurant information management |
| Categories | Category management |
| Menu Items | Food item management |
| Sides | Side option management |
| Extras | Extra option management |
| Menu Item Options | Assign sides and extras to menu items |
| Payment Methods | Manage card metadata |
| Orders | Order placement and management |
| Payments | Sandbox payment status management |
| Dashboard | Administrative statistics and analytics |

All API routes are defined in the `src/routes` directory.

## Authentication and Authorisation

The backend uses JWT authentication to protect restricted API routes.

The application supports two user roles:

- Customer
- Admin

Customers can manage their profiles and access their own orders. Administrators can manage restaurant information, menu items, categories, sides, extras and customer orders.

## Image Management

Cloudinary is used to store restaurant, category and menu item images.

Multer handles image uploads, while the image service manages image uploading and deletion. Image URLs and public IDs are stored in the database.

## Payment and Order Management

The application uses Paystack in a sandbox environment for testing payment functionality.

Payment status and order status are managed separately. Orders are associated with the registered customer who placed them.

Full card numbers and CVV values must not be stored in the application database.

## Error Handling

The backend handles:

- Invalid requests.
- Missing required fields.
- Unauthorised access.
- Forbidden access.
- Resources that cannot be found.
- Duplicate records.
- Database errors.
- Image upload errors.
- Internal server errors.

## Deployment

- Backend hosting: Render
- Database hosting: Neon
- Image storage: Cloudinary

## Author

Karabo Merinah Sekosana

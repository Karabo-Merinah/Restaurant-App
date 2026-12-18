# Terra & Thyme

Terra & Thyme is a full-stack restaurant ordering application built with React Native, Expo, TypeScript, Node.js, Express and PostgreSQL. The application allows customers to browse menus, customise meals, manage their carts and place orders. It also provides a separate admin dashboard for managing restaurant information, menu items and customer orders.

## Project Links

- [Figma Design and Prototype](https://www.figma.com/design/n3ErcBOcG6hqOFfkp0uI2P/Restaurant_app)
- [User Flow](https://www.figma.com/board/lrqxp2fOpnm8UROdrvkK4k/restaurant_app_userflow)
- [Apk download](https://drive.google.com/file/d/1HiJBF20FaycVYnTjTJAA40YgmG6bNZGQ/view?usp=drive_link)


## Customer Features

- User registration and login.
- Profile management.
- Browse and search restaurant menus.
- View food item details.
- Customise meals with sides, extras and special instructions.
- Add, update and remove cart items.
- Clear the shopping cart.
- Checkout and order placement.
- Payment method management.
- Sandbox payment integration.
- View order history and track order statuses.
- Guest browsing.
- Responsive mobile and web layouts.
- Loading states, empty states and confirmation dialogs.

## Admin Features

- Role-based admin access.
- Dashboard statistics and data visualisation.
- Restaurant information management.
- Category management.
- Menu item management.
- Sides and extras management.
- Assign sides and extras to menu items.
- Manage item availability.
- View customer orders.
- Update order statuses.
- Upload and manage images.

## Technologies Used

### Frontend

- React Native
- Expo
- Expo Router
- TypeScript
- Redux Toolkit
- Axios
- Lucide React Native

### Backend

- Node.js
- Express
- TypeScript
- PostgreSQL
- JSON Web Token (JWT)
- Multer

### External Services

- Neon
- Cloudinary
- Paystack (sandbox)
- Render

## Project Structure

```text
restaurant-app/
├── backend/
├── frontend/
└── README.md
```

## Installation and Setup

### Clone the Repository

```bash
git clone https://github.com/Karabo-Merinah/Restaurant-App.git
cd Restaurant-App
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Run the database schema located in `database/schema.sql`.

Start the backend server:

```bash
npm run dev
```

For more information, refer to the [Backend README](backend/README.md).

### Frontend Setup

Open a separate terminal from the project root.

```bash
cd frontend
npm install
```

Create a `.env` file and configure the backend API URL.

```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

For physical devices, use a reachable backend URL instead of localhost.

Start the application:

```bash
npx expo start
```

## Application Design

The application follows a dark colour scheme with beige accents, reusable components and responsive layouts for mobile, tablet and desktop devices.

The design documentation includes:

- Moodboard
- User personas
- User journey
- Sitemap
- User flow
- Wireframes
- Interactive prototypes

## Author

Karabo Merinah Sekosana


# CollabSync

CollabSync is a modern, real-time collaborative Kanban board application designed for seamless team project management. Built with the MERN stack (MongoDB, Express, React, Node.js) and powered by Socket.IO for instant updates.

![CollabSync Banner](https://via.placeholder.com/1200x600?text=CollabSync+Dashboard)

## Features

-   **Glassmorphism UI**: A stunning, modern interface with a deep gradient background and frosted glass effects.
-   **Real-time Collaboration**: Updates to boards, lists, and tasks happen instantly across all connected clients via Socket.IO.
-   **Kanban Boards**: Create multiple boards, drag-and-drop lists and tasks.
-   **Task Management**:
    -   Rich task details (Title, Description, Priority, Due Date).
    -   **Task Details Modal**: Edit everything in a focused view.
    -   Assign members to tasks.
-   **User Experience**:
    -   **Toast Notifications**: Instant feedback for your actions.
    -   **Loading Animations**: Smooth, polished loading states.
    -   **Mobile Responsive**: Works beautifully on desktops, tablets, and phones.
-   **User Profile**: dedicated profile management page.

## Tech Stack

-   **Frontend**: React, Redux Toolkit, Tailwind CSS, React Beautiful DnD, Lucide React.
-   **Backend**: Node.js, Express.js, MongoDB, Mongoose.
-   **Real-time**: Socket.IO.
-   **Authentication**: JWT (JSON Web Tokens).

## Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/Aditya19110/collabsync.git
    cd collabsync
    ```

2.  **Install Dependencies**
    ```bash
    # Install server dependencies
    cd backend
    npm install

    # Install client dependencies
    cd ../
    npm install
    ```

3.  **Environment Variables**
    Create a `.env` file in the `backend` directory:
    ```env
    PORT=5000
    MONGO_URI=connectionstring
    JWT_SECRET=jwtsec
    NODE_ENV=development
    ```

4.  **Run the App**
    ```bash
    # Run frontend and backend concurrently (if configured) or separately:
    
    # Terminal 1 (Backend)
    cd backend
    npm run server

    # Terminal 2 (Frontend)
    npm start
    ```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.
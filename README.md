# EchoSOS

**"When disaster strikes, every second becomes data."**

EchoSOS is a production-quality, scalable MERN stack application designed for disaster response. It connects citizens, police departments, hospitals, volunteers, and admins in real-time.

## Project Structure

This project contains two separate folders:
- \`backend\`: Contains the Node.js / Express server, MongoDB models, and Socket.io setup.
- \`frontend\`: Contains the Vite / React application, Tailwind CSS configuration, and Zustand global state.

---

## How to Run the App Locally in VS Code

To run this application, you need to start **both** the backend server and the frontend server at the same time. You will need two separate terminal windows in VS Code.

### Step 1: Start the Backend Server

1. Open your \`Echosos1\` folder in VS Code.
2. Open a new terminal by clicking \`Terminal\` -> \`New Terminal\` in the top menu (or press \`Ctrl + \` \`).
3. Navigate into the backend folder by typing:
   \`\`\`bash
   cd backend
   \`\`\`
4. Start the server by running:
   \`\`\`bash
   node server.js
   \`\`\`
   *(You should see "Server running on port 5000" and "MongoDB Connected" in the terminal.)*

### Step 2: Start the Frontend Application

1. Open a **second** terminal window in VS Code by clicking the \`+\` icon in the terminal panel.
2. Navigate into the frontend folder by typing:
   \`\`\`bash
   cd frontend
   \`\`\`
3. Start the Vite development server by running:
   \`\`\`bash
   npm run dev
   \`\`\`
4. Vite will give you a local network link (usually \`http://localhost:5173/\`). Ctrl+Click on that link to open the app in your browser!

---

## Environment Variables

If you need to reconfigure your database or API keys, check the \`.env\` file inside the \`backend\` folder.

- \`MONGO_URI\`: Connection string to MongoDB Atlas.
- \`JWT_SECRET\`: Secret key for authentication.
- \`GEMINI_API_KEY\`: Used for the AI incident parsing.

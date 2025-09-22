# Collaborative Canvas App

A web-based canvas application that allows authenticated users to add **images, text, and shapes**, move them around freely, and design interactive layouts.

---

## 🚀 Features

- **Authentication** – Only logged-in users can access and create designs.  
- **Interactive Canvas** – Add, resize, rotate, and move images, text, and shapes.  
- **Drag & Drop Editing** – Seamless editing experience using Konva.  
- **State Persistence** – Canvas state can be saved and restored.  

---

## 🏗️ Architecture Overview

The application follows a **modular front-end architecture** with a simple back-end service for authentication.

### Frontend
- **React** – Core framework for building UI components.  
- **React-Konva** – Handles the interactive canvas with support for shapes, images, and text.  
- **React Router** – Manages navigation between authentication and canvas editor.  
- **State Management** – Local component state + Context API for authentication flow.  

### Backend
- **Node.js + Express** – REST API for authentication and (optionally) saving/loading canvas projects.  
- **JWT Authentication** – Provides secure session handling.  
- **MongoDB (optional)** – Storage for user data and saved canvases.  

### Why these libraries?
- **React-Konva** – Simplifies working with HTML5 Canvas while providing React-style declarative APIs.  
- **JWT** – Lightweight and stateless authentication, easy to integrate with REST APIs.  
- **MongoDB** – Flexible schema for storing design data (JSON representation of canvas state).  

---

## ✂️ What Was Cut (and Why)

- **Multi-user real-time collaboration**  
  - Due to **time constraints**, multi-user editing was not implemented.  
  - Instead, the focus was placed on a single-user polished editing experience with authentication and persistence.  

---

## 🔮 Future Work: Multi-User Editing

If extended, **real-time collaboration** could be achieved as follows:

1. **WebSockets (Socket.IO)**  
   - Establish a persistent connection between clients and the server.  
   - Broadcast canvas updates (adding/moving elements) to all connected users in the same session.  

2. **Operational Transformation (OT) or CRDTs**  
   - Ensure conflict-free editing when multiple users update the same element simultaneously.  
   - Example: Using **Y.js** or **Automerge** for CRDT-based state sync.  

3. **Room/Session Management**  
   - Users can join a specific "canvas room."  
   - Each room maintains its own shared canvas state.  

4. **Optimistic UI + Server Sync**  
   - Local edits apply instantly for smooth UX.  
   - Server validates and synchronizes updates across all clients.  

---

## 🛠️ Getting Started

### Prerequisites
- Node.js >= 18  
- npm or yarn  

### Installation
```bash
git clone https://github.com/sanath-git/Canvas-Frontend.git
cd canvas-frontend
npm install
npm run dev

# 🔍 Lost and Found Portal

A full-stack web application designed to streamline reporting, searching, and claiming lost or found items. Built with a responsive HTML/CSS/JavaScript frontend and a Node.js backend, this portal replaces manual notice boards with a centralized digital tracking system.

🌐 **Live Frontend Demo:** [https://github.io](https://github.io)


## ✨ Key Features

* **Post Lost & Found Items:** Report missing or recovered belongings with item titles, descriptions, categories, dates, and locations.
* **Image Upload & Display:** Attach photos when reporting items and view them directly on item cards for quick visual identification.
* **Search & Filter:** Find items fast using real-time keyword search and filters (Lost vs. Found, category, and status).
* **Claim Management:** Submit ownership claims with verification details and track/update claim statuses (`Open`, `Claim Pending`, `Resolved`).

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3, Vanilla JavaScript
* **Backend:** Node.js, Express.js

## 📂 Project Structure

```text
lost-and-found-portal/
├── public/              # Frontend files served by Express
│   ├── index.html       # Main portal UI
│   ├── style.css        # Styling and responsive layout
│   ├── script.js        # Client-side logic & API integration
│   └── uploads/         # Uploaded item images
├── server.js            # Node.js & Express backend server
├── package.json         # Project dependencies
└── README.md            # Project documentation
```

## 🚀 How to Run Locally (Full-Stack with Node.js)

### Prerequisites
* [Node.js](https://nodejs.org) installed on your machine.

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/narehimasree/lost-and-found-portal.git
   cd lost-and-found-portal
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the backend server**
   ```bash
   node server.js
   ```

4. **Open in browser**
   Visit `http://localhost:3000` to use the full portal with image uploads and claim management.

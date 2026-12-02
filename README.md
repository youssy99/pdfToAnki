# pdfToAnki

**pdfToAnki** is a full-stack web application that automatically transforms PDF lecture notes, textbooks, and study documents into structured, ready-to-import Anki (`.apkg`) flashcard decks using Large Language Models.

## Features

* **Fast PDF Text Extraction:** Parses multi-page PDF documents cleanly using PyMuPDF (`fitz`).
* **AI-Powered Flashcard Generation:** Leverages high-speed LLM inference via Groq APIs to extract key concepts and generate concise question/answer pairs.
* **Native Anki Deck Export:** Packages generated flashcards directly into standard `.apkg` files compatible with Anki Desktop, AnkiDroid, and AnkiMobile.
* **Modern Web Interface:** Responsive React + Vite frontend for uploading documents, previewing generated cards, and downloading decks.
* **Containerized Deployment:** Fully Dockerized backend and frontend setup for reproducible local or cloud execution.

## Architecture & Tech Stack

* **Backend:** Python, FastAPI, PyMuPDF, genanki, Groq API
* **Frontend:** React, Vite, JavaScript / TypeScript
* **Infrastructure:** Docker, Docker Compose

## Project Structure

    pdfToAnki/
    ├── backend/            # FastAPI server, PDF parsing, LLM prompt pipeline, .apkg builder
    ├── frontend/           # React + Vite web application
    ├── docker-compose.yml  # Multi-container orchestration
    └── .env.example        # Environment variables template

## Getting Started

### Prerequisites

* Docker and Docker Compose (recommended), or Python 3.10+ and Node.js 18+
* A valid API key from [Groq](https://console.groq.com/)

### 1. Clone the Repository

    git clone https://github.com/youssy99/pdfToAnki.git
    cd pdfToAnki

### 2. Configure Environment Variables

Create a `.env` file in the root directory (or inside `backend/`) and add your Groq API key:

    GROQ_API_KEY=your_groq_api_key_here

### 3. Run with Docker (Recommended)

    docker compose up --build

Once the containers are running, open the frontend in your browser (typically `http://localhost:5173` or `http://localhost:3000`, depending on your port mapping).

### 4. Run Locally (Without Docker)

**Backend:**

    cd backend
    python -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    uvicorn main:app --reload

**Frontend:**

    cd frontend
    npm install
    npm run dev

## Usage

1. Open the web interface in your browser.
2. Upload a PDF study document or lecture slide deck.
3. Review the automatically generated flashcards and adjust deck settings if needed.
4. Download the generated `.apkg` file and import it directly into Anki.

## License

This project is open source and available under the MIT License.

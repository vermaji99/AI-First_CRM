# HCP Interaction Logging System (AI-First CRM)

A production-ready, medical sales-focused CRM designed for Healthcare Professional (HCP) interaction logging. Featuring a dual-mode interface (Structured Form + AI Chat) powered by LangGraph and Groq.

## 🚀 Key Features
- **Dual Logging Interface**: Side-by-side Structured Form and AI Chat Assistant.
- **AI Text Extraction**: Extract HCP, topics, sentiment, and materials from natural language chat using LangGraph.
- **Comprehensive Data Model**: Tracks attendees, topics, materials shared, samples distributed, sentiment, and outcomes.
- **Audit History**: Full tracking of record creation and updates for compliance.
- **AI Suggested Follow-ups**: Automated suggestions based on interaction sentiment and topics.
- **Modern UI**: Built with React, Tailwind CSS, and Lucide-React icons.

## 🛠 Tech Stack
- **Frontend**: React.js, Redux Toolkit, Tailwind CSS, Lucide-React.
- **Backend**: FastAPI (Python), SQLAlchemy ORM.
- **AI Engine**: LangGraph, LangChain, Groq API (specifically `gemma2-9b-it`).
- **Font**: Google Inter (Typography requirement).
- **Database**: PostgreSQL/MySQL ready (via SQLAlchemy). SQLite used for local demo convenience.

## 🤖 LangGraph AI Agent & Tools
The system utilizes a LangGraph-driven state machine to manage interactions. The agent uses the following 5 specialized tools:
1. **Log Interaction**: Automatically extracts and structures HCP data from chat input.
2. **Edit Interaction**: Allows modification of existing records via AI commands.
3. **Fetch HCP History**: Retrieves previous interactions to provide context for the current conversation.
4. **Summarize Interaction**: Generates a professional medical summary from raw notes.
5. **Suggest Next Action**: Proposes strategic next steps based on HCP sentiment and discussed topics.

## 🏃‍♂️ Getting Started

### Prerequisites
- Python 3.9+
- Node.js 16+
- [Groq API Key](https://console.groq.com/)

### Setup
1. **Clone the repository** (or navigate to the project folder).
2. **Configure Environment Variables**:
   - Open `backend/.env`
   - Replace `your_groq_api_key_here` with your actual Groq API key.
3. **Run the Project**:
   - On Windows: Double-click `start_project.bat` in the root directory.
   - Or manually:
     - **Backend**: `cd backend && pip install -r requirements.txt && python -m app.main`
     - **Frontend**: `cd frontend && npm install && npm start`

## 📂 Project Structure
```text
hcp-crm/
├── backend/
│   ├── app/
│   │   ├── ai/          # LangGraph Agent & Tools
│   │   ├── models/      # SQLAlchemy Models & Pydantic Schemas
│   │   ├── services/    # Business Logic & CRUD
│   │   └── main.py      # FastAPI Entry Point
│   └── .env             # Configuration
├── frontend/
│   ├── src/
│   │   ├── components/  # InteractionForm, ChatInterface, etc.
│   │   ├── store/       # Redux Toolkit State Management
│   │   └── App.js       # Main Layout
│   └── tailwind.config.js
└── start_project.bat    # Windows Startup Script
```

## 📝 Demo Script
1. **Login/Landing**: See the professional dashboard with "Systems Live" status.
2. **Form Logging**: Select "Dr. Smith" from the dropdown, fill in "Topics" (e.g., "OncoBoost Dosage"), set sentiment to "Positive", and save.
3. **Chat Logging**: In the AI Assistant, type: *"Met Dr. Sarah Johnson today for a lunch meeting. We discussed the new clinical trials. She was very interested. I shared the Phase III brochure."*
4. **AI Verification**: Observe the AI extracting the HCP, date, sentiment, and materials automatically and confirming the log.
5. **View History**: Check the `InteractionList` (if integrated in a separate view) or observe the state updates.

---
*Note: This system uses SQLite for simplicity in this demo. For production deployment, update the `DATABASE_URL` in `.env` to a PostgreSQL instance.*

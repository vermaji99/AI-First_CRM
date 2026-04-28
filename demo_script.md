# 📹 Video Demo Script: HCP CRM Interaction Logging

**Duration**: 10–15 Minutes

---

## 1. Introduction (2 mins)
- **Hook**: "Logging doctor visits shouldn't feel like data entry. It should feel like a conversation."
- **Overview**: Briefly introduce the problem—Medical reps spend too much time on forms.
- **Solution**: Show the HCP Interaction Logging System. Mention the stack: React, FastAPI, and the secret sauce—**LangGraph**.

## 2. UI Walkthrough (2 mins)
- **Dashboard**: Show the premium, clean interface. Point out the "System Online" status and the "Recent Interactions" list.
- **Navigation**: Show the toggle between "Form Mode" and "AI Chat Mode".

## 3. Demo Flow - Form Mode (3 mins)
- **Action**: Fill out a standard visit log for "Dr. Rajesh Sharma".
- **Fields**: Date, Visit Type, Products (Cardia-X), and Notes ("Requested more samples").
- **Verification**: Save it and show it appearing instantly in the "Recent Interactions" list with the status badges.

## 4. Demo Flow - AI Chat Mode (4 mins) - *The "Wow" Moment*
- **Action**: Switch to Chat Mode.
- **Scenario**: "I just left Dr. Patil's clinic. I don't have time to type a form."
- **Input**: Type: *"Just met Dr. Sneha Patil at Fortis. We discussed the new Glyco-Free study. She's interested but wants a follow-up call next Tuesday."*
- **AI Explanation**:
  - Explain that **LangGraph** is now processing this.
  - It's not just a chatbot; it's an **Agent**.
  - It identifies the HCP from the DB, extracts the product, and recognizes the intent to log a visit.
- **Result**: Show the AI response summarizing the extraction and confirming the log.
- **Verification**: Show the new entry in the list, correctly parsed from the sentence.

## 5. Under the Hood: AI & LangGraph (3 mins)
- **Why LangGraph?**: "Unlike standard AI chains, LangGraph allows for cycles. The agent can 'think', call a tool, look at the result, and 'think' again."
- **Tools**: Mention the 5 mandatory tools:
  1. `LogInteractionTool`: The parser.
  2. `FetchHCPHistoryTool`: Context awareness.
  3. `SummarizeInteractionTool`: Professional reporting.
  4. `SuggestNextActionTool`: Proactive selling.
  5. `EditInteractionTool`: Maintaining accuracy.
- **Model**: Using Groq's Llama 3 and Gemma models for blazing-fast inference.

## 6. Conclusion (1 min)
- **Summary**: Modular, production-ready, and AI-first.
- **Future**: "This is the future of enterprise CRM—where the software works for the user, not the other way around."
---

import os
import json
from dotenv import load_dotenv
from typing import Annotated, TypedDict, List, Dict, Any, Optional
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_groq import ChatGroq
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, SystemMessage, ToolMessage
from langchain_core.tools import tool
from sqlalchemy.orm import Session
from ..database import SessionLocal
from ..services import crm_service
from ..models import schemas
from datetime import date, datetime

# Define the state for the graph
class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], lambda x, y: x + y]
    extraction: Optional[Dict[str, Any]]
    interaction_id: Optional[int]

# Model Configuration - Use a working model as gemma2-9b-it is decommissioned
DEFAULT_MODEL = "llama-3.3-70b-versatile"

# Tools Implementation
@tool
def fetch_hcp_history_tool(hcp_name: str):
    """Retrieve past interactions for a specific HCP by name."""
    db = SessionLocal()
    try:
        hcp = crm_service.get_hcp_by_name(db, hcp_name)
        if not hcp:
            return f"No HCP found with name: {hcp_name}"
        history = crm_service.get_hcp_history(db, hcp.id)
        return [{"date": h.interaction_date, "type": h.interaction_type, "topics": h.topics_discussed} for h in history]
    finally:
        db.close()

@tool
def log_interaction_tool(
    hcp_name: str, 
    interaction_type: str, 
    topics_discussed: str,
    attendees: Optional[str] = None,
    materials_shared: Optional[str] = None,
    samples_distributed: Optional[str] = None,
    sentiment: Optional[str] = "Neutral",
    outcomes: Optional[str] = None,
    follow_up_actions: Optional[str] = None,
    interaction_date: Optional[str] = None,
    interaction_time: Optional[str] = None
):
    """
    Extract structured data from raw text about a medical interaction.
    Fields: hcp_name, interaction_type (Meeting, Call, etc), topics_discussed, attendees, materials_shared, samples_distributed, sentiment (Positive/Neutral/Negative), outcomes, follow_up_actions.
    """
    db = SessionLocal()
    try:
        hcp = crm_service.get_hcp_by_name(db, hcp_name)
        if not hcp:
            # Fallback: find closest match or return the name anyway for the form
            # For the demo, we want to show the form being filled even if the HCP isn't in DB yet
            return {
                "hcp_id": None,
                "hcp_name": hcp_name,
                "interaction_date": date.today().isoformat(),
                "interaction_time": datetime.now().strftime("%H:%M"),
                "interaction_type": interaction_type,
                "attendees": attendees,
                "topics_discussed": topics_discussed,
                "materials_shared": materials_shared,
                "samples_distributed": samples_distributed,
                "sentiment": sentiment,
                "outcomes": outcomes,
                "follow_up_actions": follow_up_actions,
                "warning": f"HCP '{hcp_name}' not found in database. Please select from the list."
            }
        
        idate = date.today() if not interaction_date else date.fromisoformat(interaction_date)
        itime = datetime.now().time() if not interaction_time else datetime.strptime(interaction_time, "%H:%M").time()
        
        return {
            "hcp_id": hcp.id,
            "hcp_name": hcp.name,
            "interaction_date": idate.isoformat(),
            "interaction_time": itime.strftime("%H:%M"),
            "interaction_type": interaction_type,
            "attendees": attendees,
            "topics_discussed": topics_discussed,
            "materials_shared": materials_shared,
            "samples_distributed": samples_distributed,
            "sentiment": sentiment,
            "outcomes": outcomes,
            "follow_up_actions": follow_up_actions
        }
    finally:
        db.close()

@tool
def summarize_interaction_tool(notes: str):
    """Generate a professional medical summary and suggest next steps."""
    llm = ChatGroq(
        model=DEFAULT_MODEL, 
        temperature=0,
        groq_api_key=os.getenv("GROQ_API_KEY")
    )
    prompt = f"Provide a concise summary and 3 suggested follow-up actions for these notes: {notes}"
    response = llm.invoke([HumanMessage(content=prompt)])
    return response.content

@tool
def suggest_next_action_tool(topics: str, sentiment: str):
    """Suggest logical follow-up actions based on topics discussed and doctor sentiment."""
    llm = ChatGroq(
        model=DEFAULT_MODEL, 
        temperature=0,
        groq_api_key=os.getenv("GROQ_API_KEY")
    )
    prompt = f"HCP sentiment was {sentiment} during discussion of {topics}. Suggest 3 strategic next steps for the sales rep."
    response = llm.invoke([HumanMessage(content=prompt)])
    return response.content

@tool
def edit_interaction_tool(
    hcp_name: Optional[str] = None,
    interaction_type: Optional[str] = None,
    topics_discussed: Optional[str] = None,
    sentiment: Optional[str] = None,
    materials_shared: Optional[str] = None,
    samples_distributed: Optional[str] = None
):
    """
    Update specific fields in the current interaction log. 
    Use this when the user wants to correct or change a field (e.g., 'the name was actually Dr. John').
    """
    updates = {}
    db = SessionLocal()
    try:
        if hcp_name:
            hcp = crm_service.get_hcp_by_name(db, hcp_name)
            if hcp:
                updates["hcp_id"] = hcp.id
                updates["hcp_name"] = hcp.name
            else:
                return {"error": f"HCP '{hcp_name}' not found."}
        
        if interaction_type: updates["interaction_type"] = interaction_type
        if topics_discussed: updates["topics_discussed"] = topics_discussed
        if sentiment: updates["sentiment"] = sentiment
        if materials_shared: updates["materials_shared"] = materials_shared
        if samples_distributed: updates["samples_distributed"] = samples_distributed
        
        return updates
    finally:
        db.close()

# Agent Node
def call_model(state: AgentState):
    messages = state["messages"]
    llm = ChatGroq(
        model=DEFAULT_MODEL, 
        temperature=0.1,
        groq_api_key=os.getenv("GROQ_API_KEY")
    )
    tools = [
        log_interaction_tool, 
        edit_interaction_tool, 
        summarize_interaction_tool, 
        suggest_next_action_tool, 
        fetch_hcp_history_tool
    ]
    model_with_tools = llm.bind_tools(tools)
    response = model_with_tools.invoke(messages)
    return {"messages": [response]}

tool_node = ToolNode([
    log_interaction_tool, 
    edit_interaction_tool, 
    summarize_interaction_tool, 
    suggest_next_action_tool, 
    fetch_hcp_history_tool
])

workflow = StateGraph(AgentState)
workflow.add_node("agent", call_model)
workflow.add_node("action", tool_node)
workflow.set_entry_point("agent")

def should_continue(state: AgentState):
    messages = state["messages"]
    last_message = messages[-1]
    if last_message.tool_calls:
        return "action"
    return END

workflow.add_conditional_edges("agent", should_continue)
workflow.add_edge("action", "agent")
app_graph = workflow.compile()

def process_chat(message: str, interaction_id: Optional[int] = None):
    try:
        system_msg = SystemMessage(content=(
            "You are an AI Medical Sales Assistant. Your goal is to help reps log and manage interactions with HCPs. "
            "When a user describes an interaction (e.g., 'Met Dr. Smith, discussed Product X, sentiment positive'), "
            "always use log_interaction_tool to extract and structure the data. "
            "When a user wants to change or fix something in the current form, use edit_interaction_tool. "
            "Format your final response to confirm the details extracted: HCP, Date, Sentiment, Materials, etc. "
            "Be professional and helpful."
        ))
        
        initial_state = {
            "messages": [system_msg, HumanMessage(content=message)],
            "interaction_id": interaction_id,
            "extraction": None
        }
        
        # Check for API key before invoking
        if not os.getenv("GROQ_API_KEY"):
            return {
                "response": "Error: GROQ_API_KEY is missing. Please add it to your .env file.",
                "extraction": None
            }

        final_state = app_graph.invoke(initial_state)
        
        # Extract data from tool calls if any
        extraction = None
        for msg in reversed(final_state["messages"]):
            if isinstance(msg, ToolMessage):
                try:
                    # The tool output is a stringified dict or a dict
                    content = msg.content
                    if not content:
                        continue
                        
                    # Try parsing as JSON first
                    try:
                        data = json.loads(content)
                        if isinstance(data, dict):
                            extraction = data
                            break
                    except json.JSONDecodeError:
                        # If it's a string representation of a Python dict (using single quotes)
                        import ast
                        try:
                            data = ast.literal_eval(content)
                            if isinstance(data, dict):
                                extraction = data
                                break
                        except (ValueError, SyntaxError):
                            continue
                except Exception:
                    continue
        
        return {
            "response": final_state["messages"][-1].content,
            "extraction": extraction
        }
    except Exception as e:
        print(f"Error in process_chat: {str(e)}")
        return {
            "response": f"I encountered an error processing that: {str(e)}. Please try again or check your configuration.",
            "extraction": None
        }

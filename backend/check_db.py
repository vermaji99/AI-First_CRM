import sqlite3
import os

def check_db():
    db_path = os.path.join(os.path.dirname(__file__), "hcp_crm.db")
    if not os.path.exists(db_path):
        print(f"Error: Database file not found at {db_path}")
        return

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    print("\n--- HCPs Table (HCPs registered) ---")
    try:
        cursor.execute("SELECT id, name, specialty, hospital_clinic FROM hcp")
        hcps = cursor.fetchall()
        if not hcps:
            print("No HCPs found.")
        for hcp in hcps:
            print(f"ID: {hcp[0]} | Name: {hcp[1]} | Specialty: {hcp[2]} | Clinic: {hcp[3]}")
    except Exception as e:
        print(f"Error reading hcp table: {e}")

    print("\n--- Interactions Table (Logged interactions) ---")
    try:
        cursor.execute("""
            SELECT id, hcp_id, interaction_date, interaction_type, topics_discussed, sentiment 
            FROM interactions 
            ORDER BY id DESC LIMIT 10
        """)
        interactions = cursor.fetchall()
        if not interactions:
            print("No interactions logged yet.")
        for inter in interactions:
            topic = inter[4] if inter[4] else "N/A"
            print(f"ID: {inter[0]} | HCP ID: {inter[1]} | Date: {inter[2]} | Type: {inter[3]} | Topic: {topic[:30]}... | Sentiment: {inter[5]}")
    except Exception as e:
        print(f"Error reading interactions table: {e}")

    conn.close()

if __name__ == "__main__":
    check_db()

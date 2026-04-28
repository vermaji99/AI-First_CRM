-- Updated SQL Schema for HCP Interaction Logging System

CREATE TABLE IF NOT EXISTS hcp (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    specialty VARCHAR(100) NOT NULL,
    hospital_clinic VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS interactions (
    id SERIAL PRIMARY KEY,
    hcp_id INTEGER REFERENCES hcp(id),
    interaction_date DATE NOT NULL,
    interaction_time TIME,
    interaction_type VARCHAR(50) NOT NULL, -- Meeting, Call, Conference, etc.
    attendees TEXT,
    topics_discussed TEXT,
    materials_shared TEXT,
    samples_distributed TEXT,
    sentiment VARCHAR(20), -- Positive, Neutral, Negative
    outcomes TEXT,
    follow_up_actions TEXT,
    ai_suggested_follow_ups TEXT, -- Stored as JSON or text
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS interaction_history (
    id SERIAL PRIMARY KEY,
    interaction_id INTEGER REFERENCES interactions(id),
    change_type VARCHAR(50),
    previous_state JSONB,
    new_state JSONB,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert realistic dummy data
INSERT INTO hcp (name, specialty, hospital_clinic) VALUES 
('Dr. Rajesh Sharma', 'Cardiologist', 'Apollo Hospital'),
('Dr. Sneha Patil', 'Endocrinologist', 'Fortis Clinic'),
('Dr. Amit Verma', 'Neurologist', 'Max Healthcare'),
('Dr. Smith', 'General Physician', 'City Clinic');

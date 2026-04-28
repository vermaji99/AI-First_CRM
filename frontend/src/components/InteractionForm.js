import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logInteraction, fetchHCPs } from '../store/crmSlice';
import { Calendar, Clock, Users, MessageSquare, Package, Smile, CheckCircle, Plus, Search, Mic } from 'lucide-react';

const InteractionForm = () => {
  const dispatch = useDispatch();
  const { hcps, draftInteraction } = useSelector((state) => state.crm);
  const [lastSynced, setLastSynced] = useState(null);
  
  const [formData, setFormData] = useState({
    hcp_id: '',
    interaction_date: new Date().toISOString().split('T')[0],
    interaction_time: new Date().toTimeString().split(' ')[0].slice(0, 5),
    interaction_type: 'Meeting',
    attendees: '',
    topics_discussed: '',
    materials_shared: '',
    samples_distributed: '',
    sentiment: 'Neutral',
    outcomes: '',
    follow_up_actions: '',
  });

  useEffect(() => {
    dispatch(fetchHCPs());
  }, [dispatch]);

  // Sync form with AI extraction
  useEffect(() => {
    if (draftInteraction) {
      setFormData(prev => ({
        ...prev,
        ...draftInteraction,
        hcp_id: draftInteraction.hcp_id ? String(draftInteraction.hcp_id) : prev.hcp_id,
      }));
      setLastSynced(new Date().toLocaleTimeString());
    }
  }, [draftInteraction]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(logInteraction(formData)).unwrap();
      alert('Interaction logged successfully!');
      setLastSynced(null);
      setFormData({
        hcp_id: '',
        interaction_date: new Date().toISOString().split('T')[0],
        interaction_time: new Date().toTimeString().split(' ')[0].slice(0, 5),
        interaction_type: 'Meeting',
        attendees: '',
        topics_discussed: '',
        materials_shared: '',
        samples_distributed: '',
        sentiment: 'Neutral',
        outcomes: '',
        follow_up_actions: '',
      });
    } catch (err) {
      alert('Failed to log interaction. Please try again.');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Log HCP Interaction</h2>
          {lastSynced && (
            <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
              <CheckCircle className="w-3 h-3" /> Auto-filled by AI at {lastSynced}
            </p>
          )}
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="p-8 overflow-y-auto space-y-8 custom-scrollbar">
        {/* Interaction Details Section */}
        <section>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">Interaction Details</h3>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">HCP Name</label>
              <div className="relative">
                <select 
                  className="w-full pl-3 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none appearance-none transition-all"
                  value={formData.hcp_id}
                  onChange={(e) => setFormData({...formData, hcp_id: e.target.value})}
                  required
                >
                  <option value="">Search or select HCP...</option>
                  {hcps.map(hcp => (
                    <option key={hcp.id} value={hcp.id}>{hcp.name}</option>
                  ))}
                </select>
                <Search className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Interaction Type</label>
              <select 
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                value={formData.interaction_type}
                onChange={(e) => setFormData({...formData, interaction_type: e.target.value})}
              >
                <option value="Meeting">Meeting</option>
                <option value="Call">Call</option>
                <option value="Conference">Conference</option>
                <option value="Email">Email</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Date</label>
              <div className="relative">
                <input 
                  type="date"
                  className="w-full pl-3 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                  value={formData.interaction_date}
                  onChange={(e) => setFormData({...formData, interaction_date: e.target.value})}
                  required
                />
                <Calendar className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Time</label>
              <div className="relative">
                <input 
                  type="time"
                  className="w-full pl-3 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                  value={formData.interaction_time}
                  onChange={(e) => setFormData({...formData, interaction_time: e.target.value})}
                />
                <Clock className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </section>

        {/* Attendees */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">Attendees</label>
          <input 
            type="text"
            placeholder="Enter names or search..."
            className="w-full p-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
            value={formData.attendees}
            onChange={(e) => setFormData({...formData, attendees: e.target.value})}
          />
        </div>

        {/* Topics Discussed */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">Topics Discussed</label>
          <textarea 
            rows="3"
            className="w-full p-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none resize-none"
            placeholder="Enter key discussion points..."
            value={formData.topics_discussed}
            onChange={(e) => setFormData({...formData, topics_discussed: e.target.value})}
          ></textarea>
          <button type="button" className="text-xs font-medium text-brand-600 flex items-center gap-1.5 hover:text-brand-700 transition-colors">
            <Mic className="w-3.5 h-3.5" /> Summarize from Voice Note (Requires Consent)
          </button>
        </div>

        {/* Materials & Samples */}
        <div className="grid grid-cols-1 gap-6">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">Materials Shared</label>
            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-sm text-slate-500 italic">{formData.materials_shared || 'No materials added.'}</span>
              <button type="button" className="text-xs font-bold bg-white border border-slate-300 px-3 py-1.5 rounded-md flex items-center gap-1 hover:bg-slate-50 transition-all">
                <Search className="w-3 h-3" /> Search/Add
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">Samples Distributed</label>
            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-sm text-slate-500 italic">{formData.samples_distributed || 'No samples added.'}</span>
              <button type="button" className="text-xs font-bold bg-white border border-slate-300 px-3 py-1.5 rounded-md flex items-center gap-1 hover:bg-slate-50 transition-all">
                <Plus className="w-3 h-3" /> Add Sample
              </button>
            </div>
          </div>
        </div>

        {/* Sentiment */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">Observed/Inferred HCP Sentiment</label>
          <div className="flex gap-6">
            {['Positive', 'Neutral', 'Negative'].map((s) => (
              <label key={s} className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="radio" 
                  name="sentiment" 
                  className="w-4 h-4 text-brand-600 border-slate-300 focus:ring-brand-500"
                  checked={formData.sentiment === s}
                  onChange={() => setFormData({...formData, sentiment: s})}
                />
                <span className={`text-sm flex items-center gap-1.5 ${formData.sentiment === s ? 'text-slate-900 font-bold' : 'text-slate-500'}`}>
                  {s === 'Positive' ? '😊' : s === 'Neutral' ? '😐' : '☹️'} {s}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Outcomes & Follow-up */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">Outcomes</label>
            <textarea 
              rows="2"
              className="w-full p-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none resize-none"
              placeholder="Key outcomes or agreements..."
              value={formData.outcomes}
              onChange={(e) => setFormData({...formData, outcomes: e.target.value})}
            ></textarea>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">Follow-up Actions</label>
            <textarea 
              rows="2"
              className="w-full p-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none resize-none"
              placeholder="Enter next steps or tasks..."
              value={formData.follow_up_actions}
              onChange={(e) => setFormData({...formData, follow_up_actions: e.target.value})}
            ></textarea>
          </div>
        </div>

        {/* AI Suggested */}
        <div className="bg-brand-50/50 p-4 rounded-xl border border-brand-100">
          <h4 className="text-xs font-bold text-brand-700 uppercase mb-2">AI Suggested Follow-ups:</h4>
          <ul className="text-xs text-brand-600 space-y-1 font-medium">
            <li className="flex items-center gap-2">• Schedule follow-up meeting in 2 weeks</li>
            <li className="flex items-center gap-2">• Send OncoBoost Phase III PDF</li>
            <li className="flex items-center gap-2">• Add Dr. Sharma to advisory board invite list</li>
          </ul>
        </div>

        <button 
          type="submit"
          className="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg shadow-brand-200 transition-all duration-300 transform hover:-translate-y-0.5"
        >
          Save Interaction
        </button>
      </form>
    </div>
  );
};

export default InteractionForm;

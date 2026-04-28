import React from 'react';
import { useSelector } from 'react-redux';
import moment from 'moment';
import { Calendar, Tag, FileText, Edit2, Clock, Users, MessageSquare, Smile, CheckCircle } from 'lucide-react';

const InteractionList = () => {
  const { interactions, loading } = useSelector((state) => state.crm);

  if (loading && interactions.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  const getSentimentEmoji = (sentiment) => {
    switch (sentiment) {
      case 'Positive': return '😊';
      case 'Negative': return '☹️';
      default: return '😐';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-bold text-slate-800">Recent Interactions</h3>
        <span className="text-xs bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded-full">{interactions.length} records</span>
      </div>
      
      {interactions.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
          <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-slate-500 font-medium">No interactions logged yet.</p>
        </div>
      ) : (
        interactions.map((interaction) => (
          <div key={interaction.id} className="bg-white p-5 rounded-xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="flex gap-3">
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-xl shadow-sm border border-slate-200">
                  {getSentimentEmoji(interaction.sentiment)}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 group-hover:text-brand-700 transition-colors">
                    {interaction.hcp?.name || 'Unknown HCP'}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                    {interaction.hcp?.specialty} • {interaction.hcp?.workplace}
                  </p>
                </div>
              </div>
              <button className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all border border-transparent hover:border-brand-100">
                <Edit2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-3 mb-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200">
                <Calendar className="w-3 h-3" />
                {moment(interaction.interaction_date).format('MMM DD, YYYY')}
              </div>
              {interaction.interaction_time && (
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200">
                  <Clock className="w-3 h-3" />
                  {interaction.interaction_time.slice(0, 5)}
                </div>
              )}
              <div className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                interaction.interaction_type === 'Meeting' 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                  : interaction.interaction_type === 'Call'
                  ? 'bg-amber-50 text-amber-700 border-amber-100'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-100'
              }`}>
                <Tag className="w-3 h-3" />
                {interaction.interaction_type}
              </div>
            </div>

            {interaction.topics_discussed && (
              <div className="text-sm text-slate-700 bg-slate-50 border border-slate-100 p-3 rounded-lg mb-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  <MessageSquare className="w-3 h-3" /> Topics
                </div>
                <p className="line-clamp-2 leading-relaxed">{interaction.topics_discussed}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mt-3">
              {interaction.attendees && (
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium bg-white border border-slate-100 p-2 rounded-md">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{interaction.attendees}</span>
                </div>
              )}
              {interaction.follow_up_actions && (
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium bg-white border border-slate-100 p-2 rounded-md">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="truncate">Follow-up set</span>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default InteractionList;

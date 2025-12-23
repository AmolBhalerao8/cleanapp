import React from 'react';
import { CleanNestState, Quote, CleanerProfile, CleanerAction } from '../types';
import { CheckCircle, SparklesIcon } from './Icons';

interface ActionPanelProps {
  state: CleanNestState | null;
}

const ActionPanel: React.FC<ActionPanelProps> = ({ state }) => {
  if (!state) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-brand-50 rounded-xl border border-brand-100">
        <SparklesIcon className="w-12 h-12 text-brand-400 mb-4" />
        <h3 className="text-xl font-semibold text-brand-900">Welcome to CleanNest</h3>
        <p className="text-brand-700 mt-2 max-w-xs">
          Your live quotes, booking details, and job lists will appear here as we chat.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4 space-y-6 bg-slate-50 rounded-xl border border-slate-200">
      
      {/* Quote Section */}
      {state.quote && state.quote.service_type && (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 animate-fade-in-up">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
             <h3 className="text-lg font-bold text-slate-800 uppercase tracking-wide">Estimated Quote</h3>
             <span className="px-3 py-1 bg-brand-100 text-brand-700 text-xs font-bold rounded-full">{state.quote.service_type}</span>
          </div>
          
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Square Footage</span>
              <span className="font-medium">{state.quote.square_feet} sq ft</span>
            </div>
             <div className="flex justify-between text-sm">
              <span className="text-slate-500">Est. Duration</span>
              <span className="font-medium">{state.quote.estimated_hours} hours</span>
            </div>
            {state.quote.add_ons.length > 0 && (
              <div className="py-2">
                <p className="text-xs font-semibold text-slate-400 mb-2 uppercase">Add-ons</p>
                {state.quote.add_ons.map((addon, idx) => (
                  <div key={idx} className="flex justify-between text-sm text-slate-600 mb-1">
                    <span>{addon.name}</span>
                    <span>${addon.price}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-dashed border-slate-300">
             <div className="flex justify-between items-end">
                <span className="text-slate-600 font-medium">Total</span>
                <span className="text-3xl font-bold text-emerald-600">${state.quote.total_price}</span>
             </div>
             <p className="text-xs text-slate-400 mt-2 text-right">Includes all fees & taxes</p>
          </div>
        </div>
      )}

      {/* Booking Details Section */}
      {state.booking && state.booking.customer_name && (
        <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-5 relative overflow-hidden animate-fade-in-up">
           <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
           <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
             <CheckCircle className="w-5 h-5 text-emerald-500" />
             Booking Details
           </h3>
           
           <div className="space-y-4">
              <div className="bg-slate-50 p-3 rounded-md">
                <p className="text-xs text-slate-500 uppercase">Address</p>
                <p className="font-medium text-slate-800">{state.booking.address || "Pending..."}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                 <div className="bg-slate-50 p-3 rounded-md">
                    <p className="text-xs text-slate-500 uppercase">Date</p>
                    <p className="font-medium text-slate-800 text-sm">{state.booking.preferred_dates[0] || "TBD"}</p>
                 </div>
                 <div className="bg-slate-50 p-3 rounded-md">
                    <p className="text-xs text-slate-500 uppercase">Time</p>
                    <p className="font-medium text-slate-800 text-sm">{state.booking.time_window}</p>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Cleaner Profile Section */}
      {state.actor_type === 'cleaner' && state.cleaner_profile && (
        <div className="bg-white rounded-lg shadow-sm border border-indigo-200 p-5 animate-fade-in-up">
          <h3 className="text-lg font-bold text-indigo-900 mb-3">Cleaner Profile</h3>
          <div className="space-y-2 text-sm">
             <p><span className="text-slate-500">Name:</span> {state.cleaner_profile.name || "In Progress"}</p>
             <p><span className="text-slate-500">Experience:</span> {state.cleaner_profile.years_experience} years</p>
             <p><span className="text-slate-500">Max Travel:</span> {state.cleaner_profile.max_travel_distance_miles} miles</p>
             <div className="flex gap-2 mt-2">
                {state.cleaner_profile.has_car && <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs">Has Car</span>}
                {state.cleaner_profile.has_own_supplies && <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs">Supplies</span>}
             </div>
          </div>
        </div>
      )}

       {/* Cleaner Actions / Jobs */}
       {state.actor_type === 'cleaner' && state.cleaner_actions && state.cleaner_actions.action_type === 'request_jobs' && (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 animate-fade-in-up">
          <h3 className="text-md font-semibold text-slate-800 mb-3">Available Jobs Near You</h3>
          {/* Mock List for Visualization */}
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="border border-slate-100 rounded p-3 hover:bg-slate-50 cursor-pointer transition-colors">
                <div className="flex justify-between items-start">
                   <div>
                     <p className="font-bold text-slate-700">Standard Clean</p>
                     <p className="text-xs text-slate-500">3.5 miles away • {i === 1 ? 'Today' : 'Tomorrow'}</p>
                   </div>
                   <span className="text-emerald-600 font-bold">${85 + i * 20}</span>
                </div>
                <button className="mt-2 w-full py-1.5 bg-brand-600 text-white text-xs font-bold rounded hover:bg-brand-700">
                  Claim Job
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default ActionPanel;

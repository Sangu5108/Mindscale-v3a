import { useState } from 'react';
import { MapPin, Search } from 'lucide-react';

export default function Clinics() {
  const [zipCode, setZipCode] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // For this local migration, we drop an iframe referencing Google Maps 
  // mimicking the behavior of the python 'nearby_clinics.py' component
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (zipCode.trim()) {
      setHasSearched(true);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="bg-gradient-to-br from-brand-blue to-blue-400 rounded-3xl p-8 text-white shadow-xl shadow-blue-200/50">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-4 tracking-tight flex items-center gap-3">
          <MapPin size={36} /> Nearby Clinics & Support
        </h1>
        <p className="text-blue-100 text-lg mb-4 max-w-2xl font-semibold">
          Finding professional help is the strongest step you can take. Enter your location below to find highly-rated mental health professionals and clinics near you.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <form onSubmit={handleSearch} className="flex gap-4 max-w-lg mx-auto mb-8">
          <input 
            type="text" 
            placeholder="Enter City or Zip Code..." 
            className="flex-1 bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-blue"
            value={zipCode}
            onChange={(e) => setZipCode(e.target.value)}
          />
          <button 
            type="submit" 
            className="bg-brand-blue text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-600 transition-colors"
          >
            <Search size={20} /> Search
          </button>
        </form>

        {hasSearched ? (
          <div className="bg-slate-50 rounded-2xl overflow-hidden border border-slate-200" style={{ height: "500px" }}>
            <iframe
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps/embed/v1/search?key=YOUR_GOOGLE_MAPS_API_KEY_HERE&q=mental+health+clinics+near+${encodeURIComponent(zipCode)}`}
            ></iframe>
            <div className="p-4 bg-yellow-50 text-yellow-800 text-sm text-center border-t border-slate-200 font-medium">
              Note: An active Google Maps Embed API Key is required to render the live map above. It currently functions as a visual placeholder mapping exactly to the previous python feature.
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400">
            <MapPin size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg">Please enter a location to begin your search.</p>
          </div>
        )}
      </div>

      <div className="bg-red-50 text-red-800 rounded-3xl p-6 border border-red-100">
        <h3 className="font-bold text-lg mb-2 flex items-center gap-2">⚠️ Emergency Resources</h3>
        <p className="text-sm">If you are in immediate danger or experiencing a medical emergency, please call your local emergency services (e.g., 911 or 988 Suicide & Crisis Lifeline) immediately or go to the nearest emergency room.</p>
      </div>
    </div>
  );
}

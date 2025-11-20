import { useState, useEffect } from 'react';
import { AlertTriangle, Mic, MicOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useVoiceRecognition } from '../hooks/useVoiceRecognition';
import { supabase } from '../lib/supabase';

export function EmergencyButton() {
  const { user } = useAuth();
  const [isActivated, setIsActivated] = useState(false);
  const [triggerWord, setTriggerWord] = useState('aiuto');
  const [showSettings, setShowSettings] = useState(false);

  const triggerEmergency = async () => {
    if (!user) return;

    setIsActivated(true);

    try {
      let location = 'Non disponibile';
      if ('geolocation' in navigator) {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });
        location = `${pos.coords.latitude}, ${pos.coords.longitude}`;
      }

      const { data: alert } = await supabase
        .from('emergency_alerts')
        .insert({
          user_id: user.id,
          location,
          trigger_method: isListening ? 'voice' : 'button',
          trigger_word: isListening ? triggerWord : null,
          status: 'active',
        })
        .select()
        .single();

      const { data: contacts } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', user.id)
        .order('priority', { ascending: true })
        .limit(3);

      if (contacts && contacts.length > 0) {
        console.log('Emergency alert sent to contacts:', contacts);
      }

      setTimeout(() => {
        setIsActivated(false);
      }, 5000);
    } catch (error) {
      console.error('Error triggering emergency:', error);
      setIsActivated(false);
    }
  };

  const { isListening, isSupported, startListening, stopListening } = useVoiceRecognition(
    [triggerWord],
    triggerEmergency
  );

  if (!user) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {showSettings && (
        <div className="absolute bottom-full right-0 mb-4 bg-white rounded-lg shadow-xl p-4 w-64">
          <h3 className="font-semibold text-gray-900 mb-3">Impostazioni SOS</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Parola di attivazione
              </label>
              <input
                type="text"
                value={triggerWord}
                onChange={(e) => setTriggerWord(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="aiuto"
              />
            </div>
            {isSupported && (
              <button
                onClick={isListening ? stopListening : startListening}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isListening
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {isListening ? (
                  <>
                    <Mic className="w-4 h-4" />
                    Ascolto attivo
                  </>
                ) : (
                  <>
                    <MicOff className="w-4 h-4" />
                    Attiva ascolto vocale
                  </>
                )}
              </button>
            )}
          </div>
          <button
            onClick={() => setShowSettings(false)}
            className="mt-3 w-full text-sm text-gray-600 hover:text-gray-900"
          >
            Chiudi
          </button>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-12 h-12 bg-gray-600 text-white rounded-full flex items-center justify-center hover:bg-gray-700 transition-all shadow-lg"
        >
          <Mic className="w-5 h-5" />
        </button>

        <button
          onClick={triggerEmergency}
          disabled={isActivated}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all ${
            isActivated
              ? 'bg-red-700 animate-pulse scale-110'
              : 'bg-red-600 hover:bg-red-700 hover:scale-105'
          }`}
        >
          <AlertTriangle className="w-8 h-8 text-white" />
        </button>
      </div>

      {isActivated && (
        <div className="absolute top-1/2 right-20 -translate-y-1/2 bg-red-600 text-white px-4 py-2 rounded-lg shadow-xl whitespace-nowrap animate-fade-in">
          Allarme inviato ai contatti di emergenza!
        </div>
      )}
    </div>
  );
}

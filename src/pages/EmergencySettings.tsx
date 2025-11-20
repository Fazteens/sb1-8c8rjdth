import { useState, useEffect } from 'react';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, EmergencyContact, EmergencyAlert } from '../lib/supabase';

export function EmergencySettings() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    email: '',
    priority: 1,
  });

  useEffect(() => {
    if (user) {
      loadContacts();
      loadAlerts();
    }
  }, [user]);

  const loadContacts = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('emergency_contacts')
      .select('*')
      .eq('user_id', user.id)
      .order('priority');

    if (data) setContacts(data);
  };

  const loadAlerts = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('emergency_alerts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (data) setAlerts(data);
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const { error } = await supabase.from('emergency_contacts').insert({
      user_id: user.id,
      contact_name: newContact.name,
      contact_phone: newContact.phone,
      contact_email: newContact.email || null,
      priority: newContact.priority,
    });

    if (!error) {
      setNewContact({ name: '', phone: '', email: '', priority: 1 });
      setShowAddForm(false);
      loadContacts();
    }
  };

  const handleDeleteContact = async (id: string) => {
    await supabase.from('emergency_contacts').delete().eq('id', id);
    loadContacts();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Sistema di Emergenza
          </h1>
          <p className="text-gray-600">
            Configura i tuoi contatti di emergenza e gestisci gli allarmi
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">
                Come funziona il sistema SOS
              </h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Puoi attivare l'allarme con il pulsante rosso in basso a destra</li>
                <li>• Oppure usa il comando vocale personalizzato (default: "aiuto")</li>
                <li>• L'allarme verrà inviato ai tuoi 3 contatti di emergenza</li>
                <li>• La tua posizione GPS verrà condivisa se disponibile</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Contatti di Emergenza
            </h2>
            {contacts.length < 3 && (
              <button
                onClick={() => setShowAddForm(true)}
                className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Aggiungi
              </button>
            )}
          </div>

          {showAddForm && (
            <form onSubmit={handleAddContact} className="mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome
                  </label>
                  <input
                    type="text"
                    value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Telefono
                  </label>
                  <input
                    type="tel"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email (opzionale)
                  </label>
                  <input
                    type="email"
                    value={newContact.email}
                    onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priorità
                  </label>
                  <select
                    value={newContact.priority}
                    onChange={(e) => setNewContact({ ...newContact, priority: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value={1}>1 - Alta</option>
                    <option value={2}>2 - Media</option>
                    <option value={3}>3 - Bassa</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700"
                >
                  Salva
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  Annulla
                </button>
              </div>
            </form>
          )}

          {contacts.length > 0 ? (
            <div className="space-y-3">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-gray-900">{contact.contact_name}</h3>
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                        Priorità {contact.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{contact.contact_phone}</p>
                    {contact.contact_email && (
                      <p className="text-sm text-gray-500">{contact.contact_email}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteContact(contact.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              Nessun contatto di emergenza configurato
            </p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Storico Allarmi
          </h2>
          {alerts.length > 0 ? (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      alert.status === 'active'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {alert.status === 'active' ? 'Attivo' : 'Risolto'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(alert.created_at).toLocaleString('it-IT')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Metodo: {alert.trigger_method === 'voice' ? 'Vocale' : 'Pulsante'}
                  </p>
                  {alert.trigger_word && (
                    <p className="text-sm text-gray-600">
                      Parola chiave: "{alert.trigger_word}"
                    </p>
                  )}
                  {alert.location && (
                    <p className="text-sm text-gray-600">
                      Posizione: {alert.location}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              Nessun allarme registrato
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

import { Store, MessageCircle, Shield, Users, Heart, TrendingUp, ArrowRight } from 'lucide-react';

type LandingPageProps = {
  onGetStarted: () => void;
};

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const features = [
    {
      icon: Store,
      title: 'Marketplace Divisi per Genere',
      description: 'FAZWOMAN per donne imprenditrici e FAZMAN per uomini imprenditori. Vendi e acquista in sicurezza.',
      color: 'from-rose-500 to-pink-600',
    },
    {
      icon: MessageCircle,
      title: 'Chat e Messaggi Privati',
      description: 'Comunica direttamente con venditori e acquirenti. Sistema di messaggistica in tempo reale.',
      color: 'from-blue-500 to-blue-600',
    },
    {
      icon: Users,
      title: 'Gruppi di Comunità',
      description: 'Crea e unisciti a gruppi tematici. Condividi esperienze e costruisci una rete di supporto.',
      color: 'from-purple-500 to-purple-600',
    },
    {
      icon: Heart,
      title: 'Consigli e Supporto',
      description: 'Marketplace di consigli professionali. Ricevi supporto da esperti e altri membri della comunità.',
      color: 'from-red-500 to-red-600',
    },
    {
      icon: Shield,
      title: 'Sicurezza Integrata',
      description: 'Bottone SOS integrato per emergenze. La tua sicurezza è la nostra priorità.',
      color: 'from-green-500 to-green-600',
    },
    {
      icon: TrendingUp,
      title: 'Cresci il Tuo Business',
      description: 'Strumenti per venditori: gestione prodotti, ordini e recensioni tutto in un unico posto.',
      color: 'from-orange-500 to-orange-600',
    },
  ];

  const stats = [
    { value: '1000+', label: 'Prodotti Disponibili' },
    { value: '500+', label: 'Venditori Attivi' },
    { value: '5000+', label: 'Membri Della Comunità' },
    { value: '98%', label: 'Soddisfazione Clienti' },
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="relative bg-gradient-to-br from-rose-500 via-pink-500 to-purple-600 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="grid grid-cols-4 gap-4 p-4 animate-pulse">
            <img src="https://images.pexels.com/photos/3394310/pexels-photo-3394310.jpeg" alt="Happy woman" className="w-full h-48 object-cover rounded-lg animate-float" style={{ animationDelay: '0s' }} />
            <img src="https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg" alt="Laughing friends" className="w-full h-48 object-cover rounded-lg animate-float" style={{ animationDelay: '0.5s' }} />
            <img src="https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg" alt="Joyful moment" className="w-full h-48 object-cover rounded-lg animate-float" style={{ animationDelay: '1s' }} />
            <img src="https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg" alt="Celebration" className="w-full h-48 object-cover rounded-lg animate-float" style={{ animationDelay: '1.5s' }} />
            <img src="https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg" alt="Friends together" className="w-full h-48 object-cover rounded-lg animate-float" style={{ animationDelay: '2s' }} />
            <img src="https://images.pexels.com/photos/1845534/pexels-photo-1845534.jpeg" alt="Happy conversation" className="w-full h-48 object-cover rounded-lg animate-float" style={{ animationDelay: '2.5s' }} />
            <img src="https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg" alt="Smiling woman" className="w-full h-48 object-cover rounded-lg animate-float" style={{ animationDelay: '3s' }} />
            <img src="https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg" alt="Group of friends" className="w-full h-48 object-cover rounded-lg animate-float" style={{ animationDelay: '3.5s' }} />
          </div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-20 backdrop-blur-sm bg-black/20">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
              FAZWOMAN
            </h1>
            <p className="text-xl md:text-2xl mb-4 text-rose-100 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              La Piattaforma per Imprenditrici e Imprenditori
            </p>
            <p className="text-lg md:text-xl mb-8 text-white/90 max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: '0.4s' }}>
              Marketplace divisi per genere, chat in tempo reale, gruppi di comunità e supporto integrato.
              Tutto ciò di cui hai bisogno per crescere il tuo business in sicurezza.
            </p>
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-rose-600 rounded-full text-lg font-semibold hover:bg-rose-50 transition-all transform hover:scale-105 shadow-xl animate-fade-in"
              style={{ animationDelay: '0.6s' }}
            >
              Inizia Gratis
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16">
            {stats.map((stat, index) => (
              <div key={stat.label} className="text-center animate-fade-in" style={{ animationDelay: `${0.8 + index * 0.1}s` }}>
                <p className="text-4xl font-bold mb-2">{stat.value}</p>
                <p className="text-rose-100">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Tutto Ciò di Cui Hai Bisogno
          </h2>
          <p className="text-xl text-gray-600">
            Una piattaforma completa per far crescere il tuo business
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border border-gray-100"
              >
                <div
                  className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}
                >
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-gradient-to-br from-rose-500 to-pink-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="text-center">
            <h2 className="text-4xl font-bold mb-6">
              Come Funziona?
            </h2>
            <div className="grid md:grid-cols-3 gap-8 mt-12">
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
                <div className="w-12 h-12 bg-white text-rose-600 rounded-full flex items-center justify-center text-2xl font-bold mb-4 mx-auto">
                  1
                </div>
                <h3 className="text-xl font-bold mb-3">Registrati Gratis</h3>
                <p className="text-rose-100">
                  Crea il tuo account in pochi secondi. Scegli se sei venditore o acquirente.
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
                <div className="w-12 h-12 bg-white text-rose-600 rounded-full flex items-center justify-center text-2xl font-bold mb-4 mx-auto">
                  2
                </div>
                <h3 className="text-xl font-bold mb-3">Crea il Tuo Negozio</h3>
                <p className="text-rose-100">
                  Apri il tuo negozio virtuale, carica prodotti con foto e descrizioni.
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
                <div className="w-12 h-12 bg-white text-rose-600 rounded-full flex items-center justify-center text-2xl font-bold mb-4 mx-auto">
                  3
                </div>
                <h3 className="text-xl font-bold mb-3">Inizia a Vendere</h3>
                <p className="text-rose-100">
                  Gestisci ordini, comunica con i clienti e fai crescere il tuo business.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">
            Pronta/o a Iniziare?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Unisciti a migliaia di imprenditori che stanno già crescendo con FAZWOMAN
          </p>
          <button
            onClick={onGetStarted}
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-full text-lg font-semibold hover:from-rose-600 hover:to-pink-700 transition-all transform hover:scale-105 shadow-xl"
          >
            Inizia Gratis Ora
            <ArrowRight className="w-5 h-5" />
          </button>
          <p className="text-sm text-gray-400 mt-4">
            Nessuna carta di credito richiesta
          </p>
        </div>
      </div>

      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-2xl font-bold bg-gradient-to-r from-rose-400 to-pink-600 bg-clip-text text-transparent mb-4">
            FAZWOMAN
          </p>
          <p className="mb-4">
            La piattaforma per imprenditrici e imprenditori
          </p>
          <p className="text-sm">
            © 2024 FAZWOMAN. Tutti i diritti riservati.
          </p>
        </div>
      </footer>
    </div>
  );
}

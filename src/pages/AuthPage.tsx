import { useState } from 'react';
import { Heart } from 'lucide-react';
import { LoginForm } from '../components/Auth/LoginForm';
import { RegisterForm } from '../components/Auth/RegisterForm';

export function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 via-pink-50 to-orange-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full mb-4">
            <Heart className="w-8 h-8 text-white" fill="currentColor" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent mb-2">
            FAZWOMAN
          </h1>
          <p className="text-gray-600">
            La community esclusiva per donne
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Solo per maggiorenni (18+)
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 text-center">
              {isLogin ? 'Benvenuta!' : 'Unisciti a noi'}
            </h2>
            <p className="text-gray-600 text-center mt-1">
              {isLogin
                ? 'Accedi al tuo account'
                : 'Crea il tuo account gratuito'}
            </p>
          </div>

          {isLogin ? (
            <LoginForm onToggle={() => setIsLogin(false)} />
          ) : (
            <RegisterForm onToggle={() => setIsLogin(true)} />
          )}
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>
            Uno spazio sicuro dove condividere consigli, fare shopping
            e avere supporto in caso di emergenza
          </p>
        </div>
      </div>
    </div>
  );
}

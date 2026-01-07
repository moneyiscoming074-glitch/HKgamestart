
import * as React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Support: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="sticky top-0 bg-white z-10 border-b border-gray-100 p-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <h1 className="font-bold text-lg">Support & Legal</h1>
      </div>

      <div className="p-4 space-y-8">
        <section>
          <h2 className="text-xl font-bold mb-4 text-primary">FAQ</h2>
          <div className="space-y-4">
            <details className="bg-gray-50 p-4 rounded-lg border border-gray-100 group">
              <summary className="font-bold text-gray-800 cursor-pointer list-none flex justify-between">
                How does payment work?
                <span className="group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-gray-600 text-sm mt-2 leading-relaxed">
                You can pay directly to the host via PayMe, FPS, or Cash. After joining a game, you will see the host's payment details. Please upload a screenshot of the transaction for verification.
              </p>
            </details>
            <details className="bg-gray-50 p-4 rounded-lg border border-gray-100 group">
              <summary className="font-bold text-gray-800 cursor-pointer list-none flex justify-between">
                Can I cancel my spot?
                <span className="group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="text-gray-600 text-sm mt-2 leading-relaxed">
                Cancellations are allowed up to 24 hours before the game starts. Refund policies depend on the specific host's rules.
              </p>
            </details>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4 text-gray-800">Contact Us</h2>
          <div className="bg-secondary text-white p-6 rounded-xl">
             <p className="mb-2">Need help with a specific game?</p>
             <p className="font-bold text-lg">support@hk-game-start.com</p>
             <div className="mt-4 pt-4 border-t border-white/20">
                <p className="text-sm opacity-80">WhatsApp Only:</p>
                <p className="font-mono">+852 1234 5678</p>
             </div>
          </div>
        </section>
        
        <section className="text-xs text-gray-400 pt-8 text-center">
            <p>Terms of Service • Privacy Policy</p>
            <p className="mt-2">© 2023 Hong Kong Game Start! All rights reserved.</p>
        </section>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import AppIcon from './icons/AppIcon';
import VTCLandChatbot from './services/VTCLandChatbot';
import ReservationCalendar from './services/ReservationCalendar';
import QuoteCalculator from './services/QuoteCalculator';
import Toast from './ui/Toast';
import './HomeScreen.css';

const CONTACT_PHONE = import.meta.env.VITE_CONTACT_PHONE || '+33783699229';
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || 'vtcland.contact@gmail.com';
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '33783699229';
const WEBSITE_URL = import.meta.env.VITE_WEBSITE_URL || 'https://vtcland.com';
const GOOGLE_REVIEW_URL = import.meta.env.VITE_GOOGLE_REVIEW_URL || 'https://www.google.com/search?q=VTCLAND+Montpellier+Avis';

const TOAST_DURATION_MS = 3500;

const HomeScreen = () => {
  const [showChatbot, setShowChatbot] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [toast, setToast] = useState(null);
  const [reservations, setReservations] = useState([]);

  const apps = [
    {
      id: 'phone',
      name: 'Téléphone',
      icon: '📞',
      color: '#4ACD56',
      action: () => window.open(`tel:${CONTACT_PHONE}`)
    },
    {
      id: 'messages',
      name: 'Messages',
      icon: '💬',
      color: '#4ACD56',
      action: () => window.open(`sms:${CONTACT_PHONE}?body=Bonjour, je souhaiterais réserver un VTC.`)
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      icon: '📱',
      color: '#25D366',
      action: () => window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=Bonjour, je souhaiterais réserver un VTC.`)
    },
    {
      id: 'mail',
      name: 'Mail',
      icon: '✉️',
      color: '#007AFF',
      action: () => window.open(`mailto:${CONTACT_EMAIL}?subject=Demande de réservation VTC&body=Bonjour, je souhaiterais réserver un VTC.`)
    },
    {
      id: 'vtcland',
      name: 'VTCLand',
      icon: '🚗',
      color: '#FF9500',
      action: () => setShowChatbot(true)
    },
    {
      id: 'calendar',
      name: 'Agenda',
      icon: '📅',
      color: '#FF3B30',
      action: () => setShowCalendar(true)
    },
    {
      id: 'calculator',
      name: 'Calculatrice',
      icon: '🔢',
      color: '#48484A',
      action: () => setShowCalculator(true)
    },
    {
      id: 'safari',
      name: 'Safari',
      icon: '🌐',
      color: '#007AFF',
      action: () => window.open(WEBSITE_URL, '_blank')
    },
    {
      id: 'google',
      name: 'Google',
      icon: '🔍',
      color: '#EA4335',
      action: () => window.open(GOOGLE_REVIEW_URL, '_blank')
    }
  ];

  // Configuration de la grille iOS (N×M)
  const ROWS = 4;
  const COLS = 3;
  const TOTAL_CELLS = ROWS * COLS;
  
  // Générer les placeholders pour les cellules vides
  const gridItems = [...apps];
  while (gridItems.length < TOTAL_CELLS) {
    gridItems.push({ id: `placeholder-${gridItems.length}`, isPlaceholder: true });
  }

  return (
    <div className="home-screen" style={{'--rows': ROWS, '--cols': COLS}}>
      <div className="apps-container">
        <div className="apps-grid">
          {gridItems.slice(0, TOTAL_CELLS).map((app) => 
            app.isPlaceholder ? (
              <div key={app.id} className="apps-grid-placeholder" />
            ) : (
              <AppIcon
                key={app.id}
                name={app.name}
                icon={app.icon}
                color={app.color}
                onClick={app.action}
              />
            )
          )}
        </div>
      </div>
      
      <div className="dock">
        <div className="dock-apps">
          {/* Applications favorites dans le dock */}
          <AppIcon
            name="VTCLand"
            icon="🚗"
            color="#FF9500"
            onClick={() => setShowChatbot(true)}
            isDock={true}
          />
          <AppIcon
            name="Téléphone"
            icon="📞"
            color="#4ACD56"
            onClick={() => window.open(`tel:${CONTACT_PHONE}`)}
            isDock={true}
          />
          <AppIcon
            name="Messages"
            icon="💬"
            color="#4ACD56"
            onClick={() => window.open(`sms:${CONTACT_PHONE}?body=Bonjour, je souhaiterais réserver un VTC.`)}
            isDock={true}
          />
          <AppIcon
            name="Safari"
            icon="🌐"
            color="#007AFF"
            onClick={() => window.open(WEBSITE_URL, '_blank')}
            isDock={true}
          />
        </div>
      </div>
      
      {/* Modales des services */}
      <VTCLandChatbot 
        isOpen={showChatbot} 
        onClose={() => setShowChatbot(false)} 
        onOpenCalculator={() => setShowCalculator(true)}
        onOpenCalendar={() => setShowCalendar(true)}
        onExecuteReservation={(reservation) => {
          setReservations(prev => [{ id: Date.now(), ...reservation }, ...prev]);
          setToast({ text: 'Réservation ajoutée', timeout: TOAST_DURATION_MS });
          setTimeout(() => setToast(null), TOAST_DURATION_MS);
          setShowChatbot(false);
          setShowCalendar(true);
        }}
      />
      <ReservationCalendar 
        isOpen={showCalendar} 
        onClose={() => setShowCalendar(false)} 
        reservations={reservations}
      />
      <QuoteCalculator 
        isOpen={showCalculator} 
        onClose={() => setShowCalculator(false)} 
      />
    </div>
  );
};

export default HomeScreen;
import React, { useState } from 'react';
import './VTCLandChatbot.css';

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const VTCLandChatbot = ({ isOpen, onClose, onOpenCalculator, onOpenCalendar, onExecuteReservation }) => {
  const [messages, setMessages] = useState([
    {
      id: newId(),
      text: "Bonjour ! Je suis votre assistant VTCLand. Comment puis-je vous aider aujourd'hui ?",
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const quickReplies = [
    "Je veux réserver un VTC",
    "Demander un devis",
    "Voir mes réservations",
    "Contacter le service client"
  ];

  const [showReservationForm, setShowReservationForm] = useState(false);
  const [reservationForm, setReservationForm] = useState({ pickup: '', destination: '', date: '', time: '', passengers: '1' });

  // Basic keyword-based FAQ intent matcher
  const faqIntents = [
    { id: 'price', keywords: ['prix', 'tarif', 'devis', 'combien'], reply: "Nos tarifs dépendent de la distance et du temps. Voulez-vous un devis rapide ?" },
    { id: 'cancellation', keywords: ['annulation', 'annuler', 'changer'], reply: "Pour annuler ou modifier une réservation, vous pouvez nous contacter via le chat ou le téléphone. Souhaitez-vous que je vous mette en relation ?" },
    { id: 'luggage', keywords: ['bagage', 'bagages', 'valise'], reply: "Vous pouvez prendre des bagages standards. Pour des bagages volumineux merci de préciser le nombre pour qu'on vous envoie un véhicule adapté." },
    { id: 'delay', keywords: ['retard', 'attente', 'retarder'], reply: "En cas de retard, contactez notre support via le chat ou par téléphone; nous ajusterons la course." },
    { id: 'billing', keywords: ['facture', 'paiement', 'paiements'], reply: "Nous acceptons cartes et espèces. Vous recevrez une facture par email après la course si vous le souhaitez." }
  ];

  const matchFAQ = (text) => {
    const normalized = (text || '').toLowerCase();
    for (const intent of faqIntents) {
      for (const kw of intent.keywords) {
        if (normalized.includes(kw)) return intent;
      }
    }
    return null;
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim() || isSending) return;

    const userText = inputMessage.trim();
    const newMessage = {
      id: newId(),
      text: userText,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputMessage('');
    setIsSending(true);

    // Check for FAQ intents and simulate response
    const intent = matchFAQ(userText);
    setTimeout(() => {
      let botText = "Merci pour votre message. Un agent va traiter votre demande sous peu.";
      if (intent) botText = intent.reply;

      setMessages(prev => [...prev, {
        id: newId(),
        text: botText,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString()
      }]);

      if (intent && intent.id === 'price') {
        setMessages(prev => [...prev, {
          id: newId(),
          text: 'Souhaitez-vous ouvrir la calculatrice de devis ?',
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString(),
          suggestion: 'calculator'
        }]);
      }

      setIsSending(false);
    }, 800);
  };

  const handleQuickReply = (reply) => {
    if (isSending) return;

    setMessages(prev => [...prev, {
      id: newId(),
      text: reply,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    }]);
    setIsSending(true);

    // Réponse automatique basée sur la sélection
    setTimeout(() => {
      let botText = "";
      switch(reply) {
        case "Je veux réserver un VTC":
          botText = "Parfait ! Voulez-vous remplir un formulaire de réservation rapide ?";
          setShowReservationForm(true);
          break;
        case "Demander un devis":
          botText = "Je peux vous ouvrir la calculatrice de devis — souhaitez-vous l'ouvrir ?";
          break;
        case "Voir mes réservations":
          botText = "Je vous redirige vers votre agenda.";
          if (onOpenCalendar) onOpenCalendar();
          break;
        default:
          botText = "Je vous mets en relation avec notre service client.";
      }

      setMessages(prev => [...prev, {
        id: newId(),
        text: botText,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString()
      }]);
      setIsSending(false);
    }, 1000);
  };

  const handleOpenCalculator = () => {
    if (onOpenCalculator) onOpenCalculator();
  };

  const handleOpenCalendar = () => {
    if (onOpenCalendar) onOpenCalendar();
  };

  const addBotMessage = (text, extra = {}) => {
    setMessages(prev => [...prev, { id: newId(), text, sender: 'bot', timestamp: new Date().toLocaleTimeString(), ...extra }]);
  };

  const handleSubmitReservation = () => {
    const { pickup, destination, date } = reservationForm;
    if (!pickup.trim() || !destination.trim() || !date) {
      addBotMessage('Merci de renseigner au minimum le départ, la destination et la date.');
      return;
    }
    if (pickup.trim().length > 200 || destination.trim().length > 200) {
      addBotMessage('Les adresses ne peuvent pas dépasser 200 caractères.');
      return;
    }
    const selectedDate = new Date(date);
    if (isNaN(selectedDate.getTime()) || selectedDate < new Date(new Date().toDateString())) {
      addBotMessage('Veuillez sélectionner une date valide (aujourd\'hui ou dans le futur).');
      return;
    }

    const reservation = { ...reservationForm };
    const apiEndpoint = import.meta.env.VITE_RESERVATION_API;
    if (apiEndpoint) {
      addBotMessage('Envoi de la réservation au serveur...');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reservation),
        signal: controller.signal
      }).then(async res => {
        clearTimeout(timeoutId);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = await res.json();
        addBotMessage('Réservation confirmée par le serveur.');
        setShowReservationForm(false);
        if (onExecuteReservation) onExecuteReservation(body || reservation);
      }).catch(err => {
        clearTimeout(timeoutId);
        const msg = err.name === 'AbortError'
          ? 'Le serveur ne répond pas. La réservation est enregistrée localement.'
          : 'Erreur lors de l\'envoi au serveur. La réservation est enregistrée localement.';
        addBotMessage(msg);
        setShowReservationForm(false);
        if (onExecuteReservation) onExecuteReservation(reservation);
      });
    } else {
      addBotMessage(`Réservation enregistrée : ${reservation.pickup} → ${reservation.destination} le ${reservation.date} à ${reservation.time || '—'}.`);
      setShowReservationForm(false);
      if (onExecuteReservation) onExecuteReservation(reservation);
    }
  };

  if (!isOpen) return null;

  const updateReservationField = (field, value) => {
    setReservationForm(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="vtcland-chatbot-overlay">
      <div className="vtcland-chatbot">
        <div className="chatbot-header">
          <div className="chatbot-header-info">
            <div className="chatbot-avatar">🚗</div>
            <div className="chatbot-title">
              <h3>VTCLand Assistant</h3>
              <span className="status-online">En ligne</span>
            </div>
          </div>
          <button className="close-button" onClick={onClose}>✕</button>
        </div>

        <div className="chatbot-messages">
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.sender}`}>
              <div className="message-bubble">
                <p>{message.text}</p>
                {message.suggestion === 'calculator' && (
                  <div className="message-suggestion">
                    <button className="suggestion-btn" onClick={() => { if (onOpenCalculator) onOpenCalculator(); }}>{'Ouvrir la calculatrice'}</button>
                  </div>
                )}
                {message.suggestion === 'calendar' && (
                  <div className="message-suggestion">
                    <button className="suggestion-btn" onClick={() => { if (onOpenCalendar) onOpenCalendar(); }}>{"Voir l'agenda"}</button>
                  </div>
                )}
                <span className="message-time">{message.timestamp}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="quick-replies">
          {quickReplies.map((reply, index) => (
            <button key={index} className="quick-reply-btn" onClick={() => handleQuickReply(reply)}>
              {reply}
            </button>
          ))}

          <div className="chatbot-ctas">
            <button className="cta" onClick={handleOpenCalculator}>Ouvrir la calculatrice</button>
            <button className="cta" onClick={handleOpenCalendar}>Voir l'agenda</button>
          </div>
        </div>

        {showReservationForm && (
          <div className="reservation-form">
            <input placeholder="Point de départ" value={reservationForm.pickup} onChange={e => updateReservationField('pickup', e.target.value)} />
            <input placeholder="Destination" value={reservationForm.destination} onChange={e => updateReservationField('destination', e.target.value)} />
            <input type="date" value={reservationForm.date} onChange={e => updateReservationField('date', e.target.value)} />
            <input type="time" value={reservationForm.time} onChange={e => updateReservationField('time', e.target.value)} />
            <select value={reservationForm.passengers} onChange={e => updateReservationField('passengers', e.target.value)}>
              <option value="1">1 passager</option>
              <option value="2">2 passagers</option>
              <option value="3">3 passagers</option>
              <option value="4">4 passagers</option>
            </select>
            <div className="reservation-actions">
              <button className="cta primary" onClick={handleSubmitReservation}>Confirmer la réservation</button>
              <button className="cta" onClick={() => setShowReservationForm(false)}>Annuler</button>
            </div>
          </div>
        )}

        <div className="chatbot-input">
          <input
            type="text"
            placeholder="Tapez votre message..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            disabled={isSending}
            aria-label="Saisir un message"
          />
          <button
            onClick={handleSendMessage}
            className="send-button"
            disabled={isSending || !inputMessage.trim()}
            aria-label="Envoyer le message"
          >➤</button>
        </div>
      </div>
    </div>
  );
};

export default VTCLandChatbot;
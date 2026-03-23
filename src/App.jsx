import React from 'react';
import PhoneScreen from './components/PhoneScreen';
import './styles/App.css';
import './styles/iOS-effects.css';
import './styles/responsive.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: 16 }}>
          <span style={{ fontSize: 48 }}>⚠️</span>
          <p style={{ color: '#FF3B30', fontWeight: 600 }}>Une erreur inattendue s'est produite.</p>
          <button onClick={() => this.setState({ hasError: false })} style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: '#007AFF', color: '#fff', cursor: 'pointer' }}>
            Réessayer
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <PhoneScreen />
    </ErrorBoundary>
  );
}

export default App

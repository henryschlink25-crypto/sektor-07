import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    const isDe = typeof document !== 'undefined' && document.documentElement.lang === 'de';
    return (
      <div className="lobby-screen">
        <div className="lobby-card clean-lobby-card" style={{ maxWidth: 460, textAlign: 'center' }}>
          <h2 className="clean-intro-title" style={{ marginBottom: 10 }}>
            {isDe ? 'Unerwarteter Fehler' : 'Unexpected Error'}
          </h2>
          <p className="clean-intro-story" style={{ marginBottom: 20 }}>
            {isDe
              ? 'Beim Laden dieses Raums ist ein Fehler aufgetreten (z. B. nach einem Update oder Verbindungsabbruch). Ein kurzer Reload behebt das Problem.'
              : 'Something went wrong while loading this room (e.g. after a fresh update or network hiccup). Reloading will recover your session.'}
          </p>
          <button
            type="button"
            className="clean-btn btn-primary"
            style={{ width: '100%' }}
            onClick={this.handleReload}
          >
            <RotateCcw size={16} />
            <span>{isDe ? 'Seite neu laden' : 'Reload Page'}</span>
          </button>
        </div>
      </div>
    );
  }
}

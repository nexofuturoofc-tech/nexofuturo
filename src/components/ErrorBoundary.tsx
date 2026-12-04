import { Component, type ErrorInfo, type ReactNode } from 'react';
import { OfficialLogo } from './OfficialLogo';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Erro inesperado ao carregar a interface.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080808] text-white flex flex-col items-center justify-center p-6 text-center">
          <OfficialLogo alwaysDarkSurface className="mb-6" imgClassName="h-14 sm:h-16" />
          <h1 className="font-display text-2xl font-semibold mb-2">Algo inesperado aconteceu</h1>
          <p className="text-sm text-neutral-400 max-w-md mb-6">
            Nossa interface encontrou uma falha temporária ao processar esta ação.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-lg bg-[#FF6900] text-white text-sm font-medium hover:bg-[#e55e00] transition-colors"
          >
            Recarregar página
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected interface error occurred.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface-canvas flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface-card border border-border-subtle rounded-2xl shadow-card p-6 text-center space-y-4">
            <div className="h-11 w-11 rounded-xl bg-danger-50 border border-red-200 flex items-center justify-center text-danger-600 mx-auto">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-ink-primary">
                Something went wrong in MorphIQ
              </h2>
              <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
                {this.state.errorMessage}
              </p>
            </div>
            <Button variant="primary" leftIcon={RotateCcw} onClick={this.handleReset}>
              Recover Workspace
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

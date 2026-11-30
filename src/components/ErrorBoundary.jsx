import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F6F1] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E4E0D8] rounded-xl p-8">
            <h2 className="text-2xl font-semibold text-[#18181B] mb-2">Something went wrong</h2>
            <p className="text-sm text-[#57534E] mb-4">
              Nyay Mitra encountered an application error. Please reload the page or sign in again.
            </p>
            <pre className="text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg p-3 overflow-x-auto text-[#B91C1C] mb-5">
              {this.state.message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] transition-colors cursor-pointer"
            >
              Reload Nyay Mitra
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

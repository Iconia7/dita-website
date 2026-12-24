import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error(error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="grid min-h-screen place-items-center p-5">
        <div className="card max-w-md p-9">
          <h1 className="text-3xl">Something went wrong.</h1>
          <p className="mt-3 leading-relaxed text-sub">Reload the page to try again. If it keeps happening, tell us at dita@daystar.ac.ke.</p>
          <button type="button" onClick={() => window.location.reload()} className="btn-navy mt-6">Reload the page</button>
        </div>
      </main>
    );
  }
}

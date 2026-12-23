import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  failed: boolean;
}

/** Graceful WebGL boundary: renders a static fallback if the context dies or is missing. */
export default class WebGlBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full w-full items-center justify-center">
          <div className="text-center">
            <p className="font-display text-2xl font-bold text-gold">WebGL unavailable</p>
            <p className="mt-2 font-mono text-xs text-bone/50">
              This spatial stage needs hardware rendering.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

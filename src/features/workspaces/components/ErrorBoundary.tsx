import React, { Component } from 'react';

// 声明 props 类型，明确 children 是一个 ReactNode（可以是任何可渲染的内容）
interface ErrorBoundaryProps {
  children: React.ReactNode;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Error in the app:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return <h2>Something went wrong!</h2>; // 可以自定义错误界面
    }
    return this.props.children; // 渲染 children
  }
}

export default ErrorBoundary;

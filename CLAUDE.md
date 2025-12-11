# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **React + Vite** Pomodoro timer application with a visual hourglass animation. The app alternates between 25-minute work sessions and 5-minute break sessions. It features a debug mode accessible via URL parameter (`?debug=1`) that provides speed multipliers for testing.

## Common Commands

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Run linter (ESLint)
npm run lint

# Preview production build locally
npm run preview
```

## Project Structure

```
pomodoro-timer/
├── src/
│   ├── App.jsx          # Main application component (timer logic & UI)
│   ├── App.css          # Component styles (animations, themes, controls)
│   ├── main.jsx         # React entry point
│   └── index.css        # Global styles
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
├── eslint.config.js     # ESLint configuration
└── package.json         # Dependencies & scripts
```

## Architecture

### Core Application Logic (src/App.jsx)

The entire application is contained in a single React component that manages:

- **Timer State**: `timeLeft` (seconds remaining), `isActive` (running/paused), `mode` ('work'/'break')
- **Timer Control**: `useEffect` with `setInterval` creates the countdown (line 24-59)
- **Mode Switching**: Automatically switches between work (25min) and break (5min) when timer reaches zero
- **Speed Multiplier**: Debug feature allowing 1x, 10x, or 60x timer speed (lines 87-95)

### Styling Approach

- **Two distinct themes**: Work mode (red gradient) and break mode (green gradient) controlled by CSS classes
- **Hourglass Animation**: CSS-based visual timer showing sand depletion/accumulation (lines 201-267 in App.css)
- **Custom Icons**: Play, pause, and reset icons implemented purely in CSS (lines 149-199)
- **Responsive Design**: Flexbox layout with dark/light mode support

### Key Technical Details

- **React Compiler**: Enabled via `babel-plugin-react-compiler` in vite.config.js:8-10
- **No TypeScript**: Project uses plain JavaScript/JSX
- **No State Management**: Single component with React hooks (no Redux/Context)
- **No Routing**: Single-page application
- **No Tests**: No test configuration found

### Debug Mode

Accessible by appending `?debug=1` to the URL. Shows a speed toggle button that cycles through:
- 1x (normal speed)
- 10x (for faster testing)
- 60x (for rapid testing)

## ESLint Configuration

The project uses flat config ESLint with:
- Recommended React hooks rules
- React refresh plugin for HMR
- Custom rule: `no-unused-vars` with pattern `^[A-Z_]` to allow constants like `process.env` (line 26 in eslint.config.js)

## Vite Configuration

Standard React + Vite setup with React Compiler plugin configured (vite.config.js:7-11).

## Dependencies

- **Runtime**: React 19.2.0, React DOM 19.2.0
- **Build**: Vite 7.2.4, @vitejs/plugin-react 5.1.1
- **Linting**: ESLint 9.39.1 with React hooks and refresh plugins
- **Type Support**: @types/react 19.2.5, @types/react-dom 19.2.3

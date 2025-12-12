# Ollama Frontend

A modern, responsive web interface for interacting with Ollama language models. Built with Next.js 14+, TypeScript, and shadcn/ui components for a seamless chat experience.

![Ollama Frontend](https://img.shields.io/badge/Next.js-14+-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat-square&logo=tailwind-css)

## ✨ Features

### 🤖 **AI Chat Interface**
- **Real-time streaming**: Live responses with typing indicators
- **Model selection**: Switch between available Ollama models
- **Thinking models**: Support for models that show reasoning process
- **Message history**: Persistent conversation management

### 🎨 **Modern UI/UX**
- **Dark/Light themes**: System-aware theme switching
- **Responsive design**: Optimized for desktop, tablet, and mobile
- **Accessibility**: Full keyboard navigation and screen reader support
- **Clean interface**: Minimalist design with intuitive controls

### 💬 **Advanced Chat Features**
- **Markdown rendering**: Full support for formatted text, code blocks, and tables
- **Syntax highlighting**: Code blocks with language detection
- **Copy functionality**: One-click copying of messages and code
- **Conversation management**: Create, rename, and organize chats

### ⚡ **Performance & Quality**
- **Streaming responses**: Real-time message updates
- **Local storage**: Conversations persist across sessions
- **Error handling**: Graceful degradation and retry mechanisms
- **Comprehensive testing**: Unit tests and property-based testing

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+
- **npm** or **yarn**
- **Ollama** running locally (default: `http://localhost:11434`)

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd ollama-frontend
   npm install
   ```

2. **Configure environment:**
   Create `.env.local` file:
   ```bash
   NEXT_PUBLIC_OLLAMA_API_URL=http://localhost:11434
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🛠️ Development

### Project Structure

```
ollama-frontend/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── globals.css        # Global styles and themes
│   │   ├── layout.tsx         # Root layout component
│   │   └── page.tsx           # Main chat page
│   ├── components/            # React components
│   │   ├── chat/             # Chat interface components
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── MessageRenderer.tsx
│   │   │   ├── MessageInput.tsx
│   │   │   └── ThinkingDisplay.tsx
│   │   ├── sidebar/          # Navigation and history
│   │   │   └── Sidebar.tsx
│   │   ├── models/           # Model selection
│   │   │   └── ModelSelector.tsx
│   │   ├── settings/         # App settings
│   │   │   └── SettingsDialog.tsx
│   │   ├── theme/            # Theme management
│   │   │   ├── ThemeProvider.tsx
│   │   │   └── ThemeToggle.tsx
│   │   └── ui/               # shadcn/ui components
│   ├── hooks/                # Custom React hooks
│   │   ├── useConversations.ts
│   │   ├── useModels.ts
│   │   ├── useStreamingChat.ts
│   │   └── useKeyboardShortcuts.ts
│   ├── lib/                  # Utilities and services
│   │   ├── api/              # Ollama API client
│   │   ├── storage/          # Local storage helpers
│   │   └── utils.ts          # Common utilities
│   └── types/                # TypeScript definitions
│       └── index.ts
├── __tests__/                # Test files
├── public/                   # Static assets
└── package.json
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build optimized production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint for code quality |
| `npm run lint:fix` | Auto-fix linting issues |
| `npm run test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Generate test coverage report |

### Key Technologies

- **[Next.js 14+](https://nextjs.org/)**: React framework with App Router
- **[TypeScript](https://www.typescriptlang.org/)**: Type-safe JavaScript
- **[shadcn/ui](https://ui.shadcn.com/)**: Modern component library
- **[Tailwind CSS](https://tailwindcss.com/)**: Utility-first CSS framework
- **[Radix UI](https://www.radix-ui.com/)**: Accessible component primitives
- **[React Markdown](https://github.com/remarkjs/react-markdown)**: Markdown rendering
- **[Lucide React](https://lucide.dev/)**: Beautiful icons

## 🧪 Testing

The project uses a comprehensive testing strategy:

### Unit Testing
- **Jest** + **React Testing Library** for component testing
- **@testing-library/jest-dom** for enhanced assertions
- **@testing-library/user-event** for user interaction testing

### Property-Based Testing
- **fast-check** for property-based testing
- Validates correctness across all possible inputs
- Tests critical properties like data persistence and message flow

### Test Coverage
```bash
npm run test:coverage
```

## 🎯 Usage

### Basic Chat
1. Select a model from the dropdown
2. Type your message in the input field
3. Press Enter or click Send
4. Watch the streaming response appear in real-time

### Keyboard Shortcuts
- `Ctrl/Cmd + N`: New conversation
- `Ctrl/Cmd + B`: Toggle sidebar
- `Escape`: Cancel streaming response

### Theme Switching
- Click the settings icon in the header
- Choose between Light, Dark, or System theme
- Theme preference is saved automatically

### Conversation Management
- Click "New Chat" to start fresh conversations
- Rename conversations by clicking the edit icon
- Delete conversations from the sidebar menu
- All conversations are saved locally

## 🔧 Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_OLLAMA_API_URL` | `http://localhost:11434` | Ollama API endpoint |

### Ollama Setup

1. **Install Ollama:**
   ```bash
   # macOS
   brew install ollama

   # Linux
   curl -fsSL https://ollama.ai/install.sh | sh
   ```

2. **Start Ollama service:**
   ```bash
   ollama serve
   ```

3. **Pull a model:**
   ```bash
   ollama pull llama2
   # or
   ollama pull codellama
   ```

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm run build
npx vercel --prod
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Static Export
```bash
npm run build
npm run export
```

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes with proper tests
4. Ensure all tests pass: `npm test`
5. Commit with conventional commits: `git commit -m "feat: add amazing feature"`
6. Push to your branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

### Code Standards
- **TypeScript**: Strict mode enabled
- **ESLint**: Follow the configured rules
- **Prettier**: Code formatting (run `npm run lint:fix`)
- **Testing**: Write tests for new features
- **Accessibility**: Ensure WCAG compliance

### Commit Convention
- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation changes
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test additions or changes
- `chore:` Build process or auxiliary tool changes

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Ollama](https://ollama.ai/) for the amazing local LLM platform
- [shadcn](https://twitter.com/shadcn) for the beautiful UI components
- [Vercel](https://vercel.com/) for the excellent Next.js framework
- The open-source community for the incredible tools and libraries

---

**Made with ❤️ for the AI community**

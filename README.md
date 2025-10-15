# Thinking Styles Assessment Website

This is a code bundle for Thinking Styles Assessment Website. The original project is available at https://www.figma.com/design/bQEU1NUjUXsoxeeWZMsQnW/Thinking-Styles-Assessment-Website.

## Features

- Modern React application built with Vite
- Tailwind CSS for styling
- Comprehensive UI components library
- Assessment taking functionality
- Multiple user dashboards (Student, Teacher, Parent)
- PDF report generation
- Responsive design

## Tech Stack

- **Frontend**: React 18, TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **PDF Generation**: jsPDF
- **Charts**: Recharts

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/dinobrefo/thinkingstyles-black-and-white.git
cd thinkingstyles-black-and-white
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3001`

### Building for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # Reusable UI components
│   └── ...             # Feature-specific components
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
└── styles/             # Global styles
```

## Deployment

This project is configured for deployment on Vercel. The `vercel.json` file contains the necessary configuration for automatic deployment.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.

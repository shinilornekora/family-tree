# Family Tree

An interactive family tree builder and visualizer. Create people, connect relatives, record family events, and explore the result as either a traditional tree or an interactive graph.

## Features

- Tree and graph visualization modes
- Person, relationship, comment, and event management
- Search, branch collapsing, and detailed person view
- Import and export in JSON format
- Resizable and reorderable workspace panels
- Russian and English interface
- Large sample-data generator for visualization testing

## Tech stack

- React 19 and TypeScript
- Vite
- Zustand
- React Flow
- React Router

## Development

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Data format

The application imports and exports JSON objects containing `people`, `families`, and `events` collections. Exported data can be edited or stored independently and imported again later.

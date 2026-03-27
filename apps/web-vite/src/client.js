import { jsx as _jsx } from "react/jsx-runtime";
import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { StartClient } from '@tanstack/react-start/client';
hydrateRoot(document, _jsx(StrictMode, { children: _jsx(StartClient, {}) }));

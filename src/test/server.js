import { setupServer } from 'msw/node';

// Each test defines only the endpoints it needs with server.use(...).
export const server = setupServer();

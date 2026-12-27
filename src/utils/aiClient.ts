import { api } from './api';

export { errorMessage } from './api';

// AI routes need the logged-in user's token, which api() adds automatically
export const callAI = <T,>(path: string, body: unknown): Promise<T> => api<T>('POST', path, body);

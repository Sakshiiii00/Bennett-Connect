import { api, send } from '../server.mjs';

export default async function handler(request, response) {
  const endpoint = new URL(request.url, 'http://localhost');
  const route = endpoint.pathname === '/api/campus'
    ? '/api/' + (endpoint.searchParams.get('campusRoute') || '')
    : endpoint.pathname;
  const encrypted = Boolean(request.socket.encrypted || process.env.VERCEL === '1');
  const campusRequest = {
    url: request.url,
    method: request.method,
    headers: request.headers,
    socket: {
      encrypted,
      remoteAddress: process.env.VERCEL === '1'
        ? request.headers['x-vercel-forwarded-for'] || request.socket.remoteAddress
        : request.socket.remoteAddress
    },
    [Symbol.asyncIterator]: () => request[Symbol.asyncIterator]()
  };
  try {
    await api(campusRequest, response, route);
  } catch (error) {
    send(response, {error: error.name === 'TimeoutError' ? 'Service timed out. Please try again.' : error.message}, error.status || 500);
  }
}

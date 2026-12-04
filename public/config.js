// Runtime API config:
// - file://         -> '' (demo mode)
// - dev server 8000 -> FastAPI local dev server on port 8001
// - Nginx / Docker  -> '/api' reverse proxy
window.WATTWISE_CONFIG = {
  apiBaseUrl:
    location.protocol === 'file:'
      ? ''
      : location.port === '8000'
        ? 'http://127.0.0.1:8001/api'
        : '/api',
};

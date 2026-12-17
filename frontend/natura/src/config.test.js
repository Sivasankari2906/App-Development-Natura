describe('API config', () => {
  const original = process.env.REACT_APP_API_URL;
  afterEach(() => {
    if (original === undefined) delete process.env.REACT_APP_API_URL; else process.env.REACT_APP_API_URL = original;
    jest.resetModules();
  });

  test('defaults to localhost:8080', () => {
    delete process.env.REACT_APP_API_URL;
    const { API_BASE_URL, API_URL } = require('./config');
    expect(API_BASE_URL).toBe('http://localhost:8080');
    expect(API_URL).toBe('http://localhost:8080/api');
  });

  test('uses REACT_APP_API_URL and drops a trailing slash', () => {
    process.env.REACT_APP_API_URL = 'https://api.example.test/';
    const { API_URL } = require('./config');
    expect(API_URL).toBe('https://api.example.test/api');
  });
});

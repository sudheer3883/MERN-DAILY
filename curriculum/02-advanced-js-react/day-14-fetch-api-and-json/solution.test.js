import test from 'node:test';
import assert from 'node:assert/strict';
import { HttpClient, HttpError, TimeoutError } from './httpClient.js';

// Helper to create mock fetch responses
function createMockFetch(handler) {
  return async (url, options) => {
    return handler(url, options);
  };
}

test('HttpClient GET 200 OK - successfully parses JSON response', async () => {
  const mockData = { id: 1, name: 'Alice', role: 'Developer' };
  const mockFetch = createMockFetch(async (url, options) => {
    assert.equal(url, 'https://api.example.com/users/1');
    assert.equal(options.method, 'GET');
    return new Response(JSON.stringify(mockData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });

  const client = new HttpClient({
    baseURL: 'https://api.example.com',
    fetchImpl: mockFetch,
  });

  const result = await client.get('/users/1');
  assert.deepEqual(result, mockData);
});

test('HttpClient GET 404 Not Found - throws structured HttpError', async () => {
  const errorPayload = { error: 'Resource not found' };
  const mockFetch = createMockFetch(async (url) => {
    return new Response(JSON.stringify(errorPayload), {
      status: 404,
      statusText: 'Not Found',
      headers: { 'Content-Type': 'application/json' },
    });
  });

  const client = new HttpClient({
    baseURL: 'https://api.example.com',
    fetchImpl: mockFetch,
  });

  await assert.rejects(
    async () => {
      await client.get('/users/999');
    },
    (err) => {
      assert.ok(err instanceof HttpError);
      assert.equal(err.status, 404);
      assert.deepEqual(err.data, errorPayload);
      assert.equal(err.message, 'HTTP Error 404 - Not Found');
      return true;
    }
  );
});

test('HttpClient GET Invalid JSON - throws HttpError on malformed body', async () => {
  const mockFetch = createMockFetch(async () => {
    return new Response('Not a JSON string { invalid', {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });

  const client = new HttpClient({
    baseURL: 'https://api.example.com',
    fetchImpl: mockFetch,
  });

  await assert.rejects(
    async () => {
      await client.get('/bad-json');
    },
    (err) => {
      assert.ok(err instanceof HttpError);
      assert.equal(err.status, 200);
      assert.match(err.message, /Failed to parse response JSON/);
      return true;
    }
  );
});

test('HttpClient POST request - serializes body and sets headers correctly', async () => {
  const requestBody = { title: 'New Post', content: 'Fetch API and JSON' };
  const responseBody = { id: 42, ...requestBody };

  const mockFetch = createMockFetch(async (url, options) => {
    assert.equal(url, 'https://api.example.com/posts');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers['Content-Type'], 'application/json');
    assert.equal(options.headers['X-Api-Key'], 'public-demo-key');
    assert.equal(options.body, JSON.stringify(requestBody));

    return new Response(JSON.stringify(responseBody), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  });

  const client = new HttpClient({
    baseURL: 'https://api.example.com',
    headers: { 'X-Api-Key': 'public-demo-key' },
    fetchImpl: mockFetch,
  });

  const result = await client.post('/posts', requestBody);
  assert.deepEqual(result, responseBody);
});

test('HttpClient Timeout - aborts and throws TimeoutError when request exceeds timeout', async () => {
  const mockFetch = createMockFetch(async (url, options) => {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        resolve(new Response('Too late', { status: 200 }));
      }, 500);

      if (options.signal) {
        options.signal.addEventListener('abort', () => {
          clearTimeout(timer);
          const abortErr = new Error('The operation was aborted');
          abortErr.name = 'AbortError';
          reject(abortErr);
        });
      }
    });
  });

  const client = new HttpClient({
    baseURL: 'https://api.example.com',
    timeout: 30,
    fetchImpl: mockFetch,
  });

  await assert.rejects(
    async () => {
      await client.get('/slow-endpoint');
    },
    (err) => {
      assert.ok(err instanceof TimeoutError);
      assert.equal(err.status, 408);
      assert.equal(err.name, 'TimeoutError');
      assert.match(err.message, /timeout/i);
      return true;
    }
  );
});

test('HttpClient Interceptors - correctly modifies request and response', async () => {
  const mockFetch = createMockFetch(async (url, options) => {
    assert.equal(options.headers['X-Custom-Header'], 'InterceptedValue');
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });

  const client = new HttpClient({
    baseURL: 'https://api.example.com',
    fetchImpl: mockFetch,
  });

  client.addRequestInterceptor((config) => {
    config.headers['X-Custom-Header'] = 'InterceptedValue';
    return config;
  });

  client.addResponseInterceptor((response) => {
    return response;
  });

  const result = await client.get('/test-interceptors');
  assert.deepEqual(result, { success: true });
});

test('HttpClient Query Parameters - appends query string correctly', async () => {
  const mockFetch = createMockFetch(async (url) => {
    assert.equal(url, 'https://api.example.com/search?q=javascript&page=2&tags=fe&tags=be');
    return new Response(JSON.stringify({ results: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });

  const client = new HttpClient({
    baseURL: 'https://api.example.com',
    fetchImpl: mockFetch,
  });

  const result = await client.get('/search', {
    params: { q: 'javascript', page: 2, tags: ['fe', 'be'] },
  });

  assert.deepEqual(result, { results: [] });
});

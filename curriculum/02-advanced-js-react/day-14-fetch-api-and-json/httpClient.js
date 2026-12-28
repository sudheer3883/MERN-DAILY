/**
 * @file httpClient.js
 * @description Robust HTTP Client wrapper supporting baseURL, timeout via AbortController,
 * JSON serialization, structured error handling, and request/response interceptors.
 */

export class HttpError extends Error {
  /**
   * @param {string} message - Error message
   * @param {number} status - HTTP status code (or 0 for network/abort errors)
   * @param {Object|string|null} data - Response payload or error details
   * @param {Response} [response] - Original Response object if available
   */
  constructor(message, status = 0, data = null, response = null) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.data = data;
    this.response = response;
  }
}

export class TimeoutError extends HttpError {
  /**
   * @param {string} [message] - Timeout message
   */
  constructor(message = 'Request timeout exceeded') {
    super(message, 408, null, null);
    this.name = 'TimeoutError';
  }
}

export class HttpClient {
  /**
   * @param {Object} [config={}] - Global client configuration
   * @param {string} [config.baseURL=''] - Base URL prepended to relative paths
   * @param {Object} [config.headers={}] - Default headers for all requests
   * @param {number} [config.timeout=0] - Default timeout in milliseconds (0 = disabled)
   * @param {Function} [config.fetchImpl=globalThis.fetch] - Custom fetch implementation (useful for testing)
   */
  constructor(config = {}) {
    this.baseURL = config.baseURL || '';
    this.headers = config.headers || {};
    this.timeout = config.timeout || 0;
    this.fetchImpl = config.fetchImpl || (typeof globalThis !== 'undefined' ? globalThis.fetch : null);

    this.interceptors = {
      request: [],
      response: [],
    };
  }

  /**
   * Add a request interceptor
   * @param {Function} onFulfilled - (config) => config | Promise<config>
   * @param {Function} [onRejected] - (error) => Promise.reject(error)
   */
  addRequestInterceptor(onFulfilled, onRejected = null) {
    this.interceptors.request.push({ onFulfilled, onRejected });
  }

  /**
   * Add a response interceptor
   * @param {Function} onFulfilled - (response) => response | Promise<response>
   * @param {Function} [onRejected] - (error) => Promise.reject(error)
   */
  addResponseInterceptor(onFulfilled, onRejected = null) {
    this.interceptors.response.push({ onFulfilled, onRejected });
  }

  /**
   * Build full URL from path and query parameters
   * @param {string} path 
   * @param {Object} [params] 
   * @returns {string}
   */
  _buildUrl(path, params) {
    let url = path;
    if (this.baseURL && !path.startsWith('http://') && !path.startsWith('https://')) {
      const cleanBase = this.baseURL.replace(/\/+$/, '');
      const cleanPath = path.replace(/^\/+/, '');
      url = `${cleanBase}/${cleanPath}`;
    }

    if (params && typeof params === 'object') {
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach(v => searchParams.append(key, v));
          } else {
            searchParams.append(key, value);
          }
        }
      }
      const queryString = searchParams.toString();
      if (queryString) {
        url += (url.includes('?') ? '&' : '?') + queryString;
      }
    }

    return url;
  }

  /**
   * Perform an HTTP request
   * @param {string} method - GET, POST, PUT, DELETE, etc.
   * @param {string} path - Endpoint path or full URL
   * @param {Object} [options={}] - Request options (data, params, headers, timeout, signal)
   * @returns {Promise<any>}
   */
  async request(method, path, options = {}) {
    const {
      data = null,
      params = null,
      headers = {},
      timeout = this.timeout,
      signal: externalSignal = null,
      responseType = 'json', // 'json', 'text', 'blob', 'response'
      ...customFetchOptions
    } = options;

    let requestConfig = {
      method: method.toUpperCase(),
      url: this._buildUrl(path, params),
      headers: {
        'Content-Type': 'application/json',
        ...this.headers,
        ...headers,
      },
      data,
      timeout,
      signal: externalSignal,
      responseType,
      ...customFetchOptions,
    };

    // Run request interceptors
    for (const interceptor of this.interceptors.request) {
      try {
        if (interceptor.onFulfilled) {
          requestConfig = await interceptor.onFulfilled(requestConfig);
        }
      } catch (err) {
        if (interceptor.onRejected) {
          return interceptor.onRejected(err);
        }
        throw err;
      }
    }

    // Set up timeout and abort controller management
    const controller = new AbortController();
    let timeoutId = null;

    if (requestConfig.signal) {
      if (requestConfig.signal.aborted) {
        controller.abort(requestConfig.signal.reason);
      } else {
        requestConfig.signal.addEventListener('abort', () => {
          controller.abort(requestConfig.signal.reason);
        });
      }
    }

    if (requestConfig.timeout > 0) {
      timeoutId = setTimeout(() => {
        controller.abort(new TimeoutError(`Request timeout of ${requestConfig.timeout}ms exceeded`));
      }, requestConfig.timeout);
    }

    // Prepare fetch body
    let fetchBody = requestConfig.data;
    if (fetchBody !== null && fetchBody !== undefined) {
      const contentType = requestConfig.headers['Content-Type'] || requestConfig.headers['content-type'] || '';
      if (contentType.includes('application/json') && typeof fetchBody === 'object' && !(fetchBody instanceof FormData) && !(fetchBody instanceof URLSearchParams) && !(fetchBody instanceof Blob) && !(fetchBody instanceof ArrayBuffer)) {
        try {
          fetchBody = JSON.stringify(fetchBody);
        } catch (serializationErr) {
          if (timeoutId) clearTimeout(timeoutId);
          throw new HttpError(`Failed to serialize request body to JSON: ${serializationErr.message}`, 0, null);
        }
      }
    }

    const fetchOptions = {
      method: requestConfig.method,
      headers: requestConfig.headers,
      body: ['GET', 'HEAD'].includes(requestConfig.method) ? undefined : fetchBody,
      signal: controller.signal,
      ...customFetchOptions,
    };

    let response;
    try {
      if (!this.fetchImpl) {
        throw new Error('No fetch implementation available. Provide globalThis.fetch or pass fetchImpl in config.');
      }
      response = await this.fetchImpl(requestConfig.url, fetchOptions);
    } catch (err) {
      if (timeoutId) clearTimeout(timeoutId);

      // Check if aborted due to timeout or external signal
      if (err.name === 'AbortError' || controller.signal.aborted) {
        const abortReason = controller.signal.reason;
        if (abortReason instanceof TimeoutError || (abortReason && abortReason.name === 'TimeoutError')) {
          const timeoutErr = new TimeoutError(abortReason.message || `Request timeout of ${requestConfig.timeout}ms exceeded`);
          throw timeoutErr;
        }
        if (externalSignal && externalSignal.aborted) {
          const cancelErr = new HttpError('Request aborted by user', 0, null);
          cancelErr.name = 'AbortError';
          throw cancelErr;
        }
        const timeoutErr = new TimeoutError(`Request timeout of ${requestConfig.timeout}ms exceeded`);
        throw timeoutErr;
      }

      // Network error or fetch failure
      const netErr = new HttpError(`Network error: ${err.message}`, 0, null);
      // Run response error interceptors if any
      let interceptedErr = netErr;
      for (const interceptor of this.interceptors.response) {
        if (interceptor.onRejected) {
          try {
            interceptedErr = await interceptor.onRejected(interceptedErr);
          } catch (rejErr) {
            interceptedErr = rejErr;
          }
        }
      }
      throw interceptedErr;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }

    // Process response
    let responseObj = response;
    for (const interceptor of this.interceptors.response) {
      try {
        if (interceptor.onFulfilled) {
          responseObj = await interceptor.onFulfilled(responseObj);
        }
      } catch (err) {
        if (interceptor.onRejected) {
          return interceptor.onRejected(err);
        }
        throw err;
      }
    }

    // Handle non-2xx status codes explicitly
    if (!response.ok) {
      let errorData = null;
      const contentType = response.headers.get('content-type') || '';
      try {
        if (contentType.includes('application/json')) {
          errorData = await response.json();
        } else {
          errorData = await response.text();
        }
      } catch (parseErr) {
        errorData = null;
      }

      const statusMessage = response.statusText ? ` - ${response.statusText}` : '';
      const httpErr = new HttpError(
        `HTTP Error ${response.status}${statusMessage}`,
        response.status,
        errorData,
        response
      );
      throw httpErr;
    }

    // Parse successful response data according to responseType
    if (responseType === 'response') {
      return response;
    }

    if (responseType === 'text') {
      return await response.text();
    }

    if (responseType === 'blob') {
      return await response.blob();
    }

    // Default 'json'
    // Check if response has content
    const contentLength = response.headers.get('content-length');
    if (contentLength === '0') {
      return null;
    }

    try {
      const text = await response.text();
      if (!text || text.trim() === '') {
        return null;
      }
      return JSON.parse(text);
    } catch (jsonErr) {
      throw new HttpError(`Failed to parse response JSON: ${jsonErr.message}`, response.status, null, response);
    }
  }

  /**
   * Convenience GET method
   * @param {string} path 
   * @param {Object} [options] 
   */
  get(path, options = {}) {
    return this.request('GET', path, options);
  }

  /**
   * Convenience POST method
   * @param {string} path 
   * @param {any} [data] 
   * @param {Object} [options] 
   */
  post(path, data = null, options = {}) {
    return this.request('POST', path, { ...options, data });
  }

  /**
   * Convenience PUT method
   * @param {string} path 
   * @param {any} [data] 
   * @param {Object} [options] 
   */
  put(path, data = null, options = {}) {
    return this.request('PUT', path, { ...options, data });
  }

  /**
   * Convenience PATCH method
   * @param {string} path 
   * @param {any} [data] 
   * @param {Object} [options] 
   */
  patch(path, data = null, options = {}) {
    return this.request('PATCH', path, { ...options, data });
  }

  /**
   * Convenience DELETE method
   * @param {string} path 
   * @param {Object} [options] 
   */
  delete(path, options = {}) {
    return this.request('DELETE', path, options);
  }
}

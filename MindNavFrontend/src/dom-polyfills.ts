(global as any).window = {
  navigator: {
    userAgent: 'node.js',
    language: 'en-US',
    languages: ['en-US', 'en'],
    platform: 'Node.js'
  },
  location: {},
  addEventListener: () => {},
  removeEventListener: () => {},
  getComputedStyle: () => ({}),
  document: {},
  localStorage: {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {}
  }
};

if (typeof global.navigator === 'undefined') {
  (global as any).navigator = (global as any).window.navigator;
}

(global as any).localStorage = (global as any).window.localStorage;

(global as any).document = {
  createElement: () => ({
    style: {},
    setAttribute: () => {},
    getAttribute: () => null,
    appendChild: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    cloneNode: () => ({}),
    remove: () => {},  // ✅ Added
    classList: {
      add: () => {},
      remove: () => {},
      contains: () => false
    }
  }),
  createElementNS: () => ({}),
  createTextNode: () => ({}),
  createComment: () => ({}),
  createDocumentFragment: () => ({
    appendChild: () => {}
  }),
  getElementById: () => ({
    setAttribute: () => {},
    appendChild: () => {},
    removeChild: () => {},
    remove: () => {},  // ✅ Added
    style: {},
    classList: {
      add: () => {},
      remove: () => {},
      contains: () => false
    }
  }),
  querySelector: () => ({
    setAttribute: () => {},
    getAttribute: () => null,
    appendChild: () => {},
    removeChild: () => {},
    remove: () => {},  // ✅ Added
    style: {},
    classList: {
      add: () => {},
      remove: () => {},
      contains: () => false
    }
  }),
  querySelectorAll: () => [
    {
      setAttribute: () => {},
      getAttribute: () => null,
      appendChild: () => {},
      removeChild: () => {},
      remove: () => {},  // ✅ Added
      style: {},
      classList: {
        add: () => {},
        remove: () => {},
        contains: () => false
      }
    }
  ],
  getElementsByTagName: (tag: string) => [
    {
      tagName: tag,
      setAttribute: () => {},
      getAttribute: () => null,
      appendChild: () => {},
      removeChild: () => {},
      remove: () => {},  // ✅ Added
      style: {},
      classList: {
        add: () => {},
        remove: () => {},
        contains: () => false
      }
    }
  ],
  getElementsByClassName: () => [],
  getElementsByName: () => [],
  body: {
    appendChild: () => {},
    removeChild: () => {},
    insertBefore: () => {},
    remove: () => {},  // ✅ Added
    style: {},
    setAttribute: () => {},
    querySelector: () => ({
      setAttribute: () => {},
      getAttribute: () => null,
      appendChild: () => {},
      removeChild: () => {},
      remove: () => {},  // ✅ Added
      style: {}
    }),
    querySelectorAll: () => []
  },
  head: {
    appendChild: () => {},
    removeChild: () => {},
    insertBefore: () => {},
    remove: () => {},  // ✅ Added
    style: {}
  },
  documentElement: {
    style: {},
    setAttribute: () => {}
  },
  addEventListener: () => {},
  removeEventListener: () => {}
};

(global as any).window.document = (global as any).document;

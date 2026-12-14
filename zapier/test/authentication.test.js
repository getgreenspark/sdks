const App = require('../index');

const { test } = App.authentication;

// A stand-in for the `z` object that records the request instead of sending it.
const fakeZ = (response) => {
  const requests = [];
  class ZapierError extends Error {
    constructor(message, type, status) {
      super(message);
      this.type = type;
      this.status = status;
    }
  }
  return {
    requests,
    errors: { Error: ZapierError },
    request: async (options) => {
      requests.push(options);
      return response;
    },
  };
};

const bundle = { authData: { apiKey: 'test-key' } };

describe('authentication.test', () => {
  beforeEach(() => {
    process.env.PROD_BASE_URL = 'https://api.example.test';
    delete process.env.DEVELOPMENT;
  });

  it('sends the key in the x-api-key header to the account check, with no body', async () => {
    const z = fakeZ({ status: 200, data: { accountId: 'account-1', companyName: 'Acme Ltd' } });

    const result = await test(z, bundle);

    expect(result).toEqual({ accountId: 'account-1', companyName: 'Acme Ltd' });
    expect(z.requests).toHaveLength(1);
    expect(z.requests[0]).toMatchObject({
      url: 'https://api.example.test/v1/api-key/account',
      method: 'GET',
      headers: { 'x-api-key': 'test-key' },
    });
    expect(z.requests[0].body).toBeUndefined();
  });

  it('rejects a key that is not a valid private key', async () => {
    await expect(test(fakeZ({ status: 401 }), bundle)).rejects.toMatchObject({
      message: expect.stringContaining('Private API key'),
      status: 401,
    });
  });

  it('rejects an account whose plan cannot create impact', async () => {
    await expect(test(fakeZ({ status: 403 }), bundle)).rejects.toMatchObject({
      message: expect.stringContaining('paid business plan'),
      status: 403,
    });
  });

  it('labels the connection with the company name', () => {
    expect(App.authentication.connectionLabel).toBe('{{bundle.inputData.companyName}}');
  });
});

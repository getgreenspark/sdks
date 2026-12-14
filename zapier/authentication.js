// Zapier's connection test. It calls a private endpoint with the key in the x-api-key header, the way Create Impact
// sends it, and that endpoint carries Create Impact's plan gate: a connection succeeds only when its Zaps can create impact.
const test = async (z, bundle) => {
  const isDevelopment = process.env.DEVELOPMENT === 'true';
  const baseUrl = isDevelopment
    ? process.env.DEV_BASE_URL
    : process.env.PROD_BASE_URL;

  const response = await z.request({
    url: `${baseUrl}/v1/api-key/account`,
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'x-api-key': bundle.authData.apiKey,
    },
  });

  switch (response.status) {
    case 200:
      return response.data;
    case 401:
      throw new z.errors.Error(
        'This API key is not valid. Use a Private API key from your Greenspark account.',
        'AuthenticationError',
        401,
      );
    case 403:
      throw new z.errors.Error(
        'Your Greenspark plan cannot use Zapier. Zapier needs a paid business plan.',
        'AuthenticationError',
        403,
      );
    default:
      throw new z.errors.Error(
        `Greenspark could not check the API key (status ${response.status}). Try again later.`,
        'AuthenticationError',
        response.status,
      );
  }
};

module.exports = {
  type: 'custom',
  test: test,
  connectionLabel: '{{bundle.inputData.companyName}}',
  fields: [
    {
      computed: false,
      key: 'apiKey',
      required: true,
      label: 'API Key',
      type: 'string',
      helpText:
        "You can find your API keys in your Account under the [API Keys](https://app.getgreenspark.com/account?tab=apiKey) tab. Click on the 'Create API Key' button to start. Name your API key and choose 'Private API key' as the type, then click on the 'Create API Key' button to generate your key. Copy and paste your API key here and handle it as a secret (store it safely). Your API key is only shown to you once so you can't view it after you close this dialog, but you can always create a new one if needed. ",
    },
  ],
  customConfig: {},
};

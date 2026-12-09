const test = async (z, bundle) => {
  const isDevelopment = process.env.DEVELOPMENT === 'true';
  const baseUrl = isDevelopment
    ? process.env.DEV_BASE_URL
    : process.env.PROD_BASE_URL;

  const options = {
    url: `${baseUrl}/v1/api-key/validate`,
    method: 'POST',
    body: {
      apiKey: bundle.authData.apiKey,
      type: 'ZAPIER_KEY',
    },
  };

  return z.request(options).then((response) => {
    response.throwForStatus();
    const results = response.json;

    // You can do any parsing you need for results here before returning them

    return results;
  });
};

module.exports = {
  type: 'custom',
  test: test,
  fields: [
    {
      computed: false,
      key: 'apiKey',
      required: true,
      label: 'API Key',
      type: 'string',
      helpText:
        "You can find your API keys in your Account under the [API Keys](https://app.getgreenspark.com/account?tab=apiKey) tab. Click on the 'Create API Key' button to start. Name your API key and choose 'Zapier API' as the type, then click on the 'Create API Key' button to generate your key. Copy and paste your API key here and handle it as a secret (store it safely). Your API key is only shown to you once so you can't view it after you close this dialog, but you can always create a new one if needed. ",
    },
  ],
  customConfig: {},
};

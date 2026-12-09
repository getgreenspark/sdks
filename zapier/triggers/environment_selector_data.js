const perform = async (z, bundle) => {
  const isDevelopment = process.env.DEVELOPMENT === 'true';

  const dev = {
    id: 'dev',
    baseUrl: process.env.DEV_BASE_URL,
    label: 'Development environment',
  };

  const sandbox = {
    id: 'sandbox',
    baseUrl: process.env.SANDBOX_BASE_URL,
    label: 'Sandbox environment',
  };

  const prod = {
    id: 'prod',
    baseUrl: process.env.PROD_BASE_URL,
    label: 'Production environment',
  };

  return isDevelopment ? [dev, sandbox, prod] : [sandbox, prod];
};

module.exports = {
  operation: {
    perform: perform,
    sample: {
      id: 'dev',
      baseUrl: 'https://dev-api.getmads.com',
      label: 'Development environment',
    },
    type: 'polling',
    outputFields: [{ key: 'id' }, { key: 'baseUrl' }, { key: 'label' }],
  },
  display: {
    description: 'Populates the Create Impact environment selector data',
    hidden: true,
    label: 'Environment Selector Data',
  },
  key: 'environmentSelectorData',
  noun: 'Environment Selector Data',
};

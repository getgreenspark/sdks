const inputFields = async (z, bundle) => {
  if (bundle.inputData.postPurchaseEmail) {
    return {
      key: 'postPurchaseEmailAddress',
      label: 'Recipient email address',
      type: 'string',
      required: true,
    };
  }
};

const inputFields1 = async (z, bundle) => {
  if (bundle.inputData.postPurchaseEmail) {
    return {
      key: 'postPurchaseEmailCustomerFirstName',
      label: 'Recipient First Name',
      type: 'string',
      required: false,
    };
  }
};

const inputFields2 = async (z, bundle) => {
  if (bundle.inputData.postPurchaseEmail) {
    return {
      key: 'postPurchaseEmailCustomerLastName',
      label: 'Recipient Last Name',
      type: 'string',
      required: false,
    };
  }
};

const inputFields3 = async (z, bundle) => {
  if (bundle.inputData.postPurchaseEmail) {
    return {
      key: 'impactActionType',
      label: 'Custom Impact Action Type',
      type: 'string',
      required: false,
      helpText:
        'You can set a custom type for the impact action. This name will appear on the impact emails sent out as well as within the customers impact wallet. We would recommend names such as "review", "newsletter signup", "app download". If left blank we will simply use "impact action".',
    };
  }
};

const perform = async (z, bundle) => {
  const RESERVED_METADATA_KEYS = [
    'customerId',
    'merchantId',
    'customerEmail',
    'customerFirstName',
    'customerLastName',
    'triggerName',
    'impactActionType',
  ];

  function getUrl() {
    const baseUrl = bundle.inputData.servers;
    const sourceId = bundle.inputData.sourceId;
    const triggerId = bundle.inputData.triggerId;

    return `${baseUrl}/v1/impacts/sources/${sourceId}/triggers/${triggerId}`;
  }

  function getValidatedImpactPurchases() {
    // bundle.inputData.impactPurchases example: [{"trees":10,"carbon":20,"plastic":30}]
    const formDataImpactPurchases = bundle.inputData.impactPurchases[0];
    const values = Object.values(formDataImpactPurchases);

    const hasNonIntegerValue = values.some(
      (amount) => !Number.isInteger(amount),
    );
    const allAmountIsZero = values.every((amount) => amount === 0);

    const errors = [];

    if (hasNonIntegerValue) {
      errors.push('All purchase amount must be an integer.');
    }
    if (allAmountIsZero) {
      errors.push('All the impact purchase amounts are 0.');
    }
    if (errors.length) {
      throw new z.errors.Error(
        `Action form validation error: ${errors.join(' ')}`,
      );
    }

    return Object.entries(formDataImpactPurchases)
      .map(([key, value]) => ({ type: key, amount: value }))
      .filter((purchase) => purchase.amount !== 0);
  }

  function getPostPurchaseEmailData() {
    if (!bundle.inputData.postPurchaseEmail) {
      return null;
    }

    return {
      customerEmail: bundle.inputData.postPurchaseEmailAddress,
      customerFirstName: bundle.inputData.postPurchaseEmailCustomerFirstName,
      customerLastName: bundle.inputData.postPurchaseEmailCustomerLastName,
      impactActionType: bundle.inputData.impactActionType || 'impact action',
    };
  }

  function getValidatedRawMetadata() {
    const rawMetadata = bundle.inputData.metadata || {};

    if (!Object.keys(rawMetadata).length) {
      // no metadata is set, therefore rawMetadata is an empty object: {}
      return rawMetadata;
    }

    const isReservedMetadataKeyUsed = Object.keys(rawMetadata).some((key) =>
      RESERVED_METADATA_KEYS.includes(key),
    );
    const isMetadataWithoutKey = Object.keys(rawMetadata).some((key) => !key);
    // validating for metadata entries without value is not needed as Zapier does NOT add those metadata fields to the bundle.inputData.metadata object

    if (isReservedMetadataKeyUsed) {
      throw new z.errors.Error(
        `Action form validation error: one of the reserved metadata keys was used. Reserved metadata keys are: ${RESERVED_METADATA_KEYS.join(', ')}`,
      );
    }

    if (isMetadataWithoutKey) {
      throw new z.errors.Error(
        'Action form validation error: all metadata entry must have a key',
      );
    }

    return rawMetadata;
  }

  function getMetadata() {
    const rawMetadata = getValidatedRawMetadata();
    const postPurchaseEmailData = getPostPurchaseEmailData();
    const zapTriggerName = bundle.inputData.zapTriggerName;

    if (postPurchaseEmailData) {
      const {
        customerEmail,
        customerFirstName,
        customerLastName,
        impactActionType,
      } = postPurchaseEmailData;
      // customerEmail is mandatory field
      rawMetadata.customerEmail = customerEmail;

      // getPostPurchaseEmailData function provides a value for impactActionType if not given
      // fallback value is "impact action"
      rawMetadata.impactActionType = impactActionType;

      // customerFirstName and customerLastName are optional fields
      if (customerFirstName) rawMetadata.customerFirstName = customerFirstName;
      if (customerLastName) rawMetadata.customerLastName = customerLastName;
    }

    // zapTriggerName is mandatory
    rawMetadata.triggerName = zapTriggerName;

    return Object.keys(rawMetadata).map((key) => ({
      key,
      value: rawMetadata[key],
    }));
  }

  function handleError(status) {
    let error = [];

    switch (status) {
      case 200:
      case 201:
        return;
      case 400:
        error = [
          status,
          'Bad Request',
          'The server could not process the request.',
        ];
        break;
      case 401:
        error = [
          status,
          'Unauthorized',
          'There is a problem with your provided API key.',
        ];
        break;
      case 403:
        error = [
          status,
          'Forbidden',
          "You don't have the right plan to use the API.",
        ];
        break;
      case 404:
        error = [
          status,
          'Not Found',
          'The server could not find the requested resource. This means that the endpoint is valid but the resource itself does not exist.',
        ];
        break;
      case 500:
        error = [
          status,
          'Internal Server Error',
          'The server has encountered a situation it does not know how to handle.',
        ];
        break;
      default:
        error = [
          status,
          'Something went wrong',
          'An error occured that we did not expected',
        ];
        break;
    }

    throw new z.errors.Error(error.join(', '));
  }

  const apiKey = bundle.authData.apiKey;
  const url = getUrl();
  const impactPurchases = getValidatedImpactPurchases();
  const metadata = getMetadata();

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'x-api-key': apiKey,
  };

  const body = { impactPurchases, metadata };

  const options = {
    url,
    method: 'POST',
    headers,
    body,
  };

  return z.request(options).then((response) => {
    handleError(parseInt(response.status));
    return { status: 'Success' };
  });
};

module.exports = {
  display: {
    description: 'Creates a positive impact',
    hidden: false,
    label: 'Create Impact',
  },
  key: 'create_impact',
  noun: 'Impact',
  operation: {
    inputFields: [
      {
        key: 'zapTriggerName',
        label: 'Trigger',
        type: 'string',
        helpText:
          'The app that you are using to trigger the impact action within Greenspark. This can be any of the 5000+ Zapier apps such as Klaviyo, Shopify, Google Sheets or Slack.',
        required: true,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'servers',
        label: 'Server',
        type: 'string',
        dynamic: 'environmentSelectorData.baseUrl.label',
        helpText:
          'Use the Sandbox server to test your integration and switch to Production once you are ready to create real impact. Please note that any impact created in the Sandbox Environment will not be billed or displayed in your dashboard. Any impact made in the Production Environment will show within your Greenspark dashboard and be billed.',
        required: true,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'triggerId',
        label: 'Trigger Id',
        type: 'string',
        helpText:
          'A Trigger is the second level to differentiate your created Impacts. It holds a name and a type. Triggers can easily be created within your Greenspark dashboard.',
        required: true,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'sourceId',
        label: 'Source Id',
        type: 'string',
        helpText:
          'A Source is the first level to differentiate your created Impacts. It holds the name and id for the Zapier Integration.\nEasily create a Source from your Greenspark dashboard.',
        required: true,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'impactPurchases',
        children: [
          {
            key: 'trees',
            label: 'Trees Amount',
            type: 'number',
            default: '0',
            helpText: 'Enter the amount of trees that you would like to plant.',
            required: false,
            list: false,
            altersDynamicFields: false,
          },
          {
            key: 'carbon',
            label: 'Carbon Amount',
            type: 'number',
            default: '0',
            helpText: 'Enter the amount of CO2 that you would like to offset.',
            required: false,
            list: false,
            altersDynamicFields: false,
          },
          {
            key: 'plastic',
            label: 'Plastic Amount',
            type: 'number',
            default: '0',
            helpText:
              'Enter the amount of plastic that you would like to rescue.',
            required: false,
            list: false,
            altersDynamicFields: false,
          },
          {
            key: 'kelp',
            label: 'Kelp Amount',
            type: 'number',
            default: '0',
            helpText: 'Enter the amount of kelp that you would like to plant.',
            required: false,
            list: false,
            altersDynamicFields: false,
          },
          {
            key: 'bees',
            label: 'Bees amount',
            type: 'number',
            default: '0',
            helpText:
              'Enter the amount of bees that you would like to protect.',
            required: false,
            list: false,
            altersDynamicFields: false,
          },
          {
            key: 'water',
            label: 'Days of water amount',
            type: 'number',
            default: '0',
            helpText:
              'Enter the amount of days of water you would like to provide.',
            required: false,
            list: false,
            altersDynamicFields: false,
          },
        ],
        label: 'Impact Purchases',
        required: false,
        altersDynamicFields: false,
      },
      {
        key: 'metadata',
        label: 'Metadata',
        helpText:
          'As metadata you can store up to 50 key-value pairs. You can use them to associate additional data with your impact to help with future segmentation.',
        dict: true,
        required: false,
        altersDynamicFields: false,
      },
      {
        key: 'postPurchaseEmail',
        label: 'Post Action Email',
        type: 'boolean',
        choices: [
          {
            label: 'Do not send post action email',
            sample: 'false',
            value: 'false',
          },
          { label: 'Send post action email', sample: 'true', value: 'true' },
        ],
        helpText:
          'This will trigger an email to be sent based on the settings you created within the Post-Purchase Engagement tool of the Greenspark platform.',
        required: true,
        list: false,
        altersDynamicFields: true,
      },
      inputFields,
      inputFields1,
      inputFields2,
      inputFields3,
    ],
    sample: { status: 'Success' },
    outputFields: [{ key: 'status' }],
    perform: perform,
  },
};

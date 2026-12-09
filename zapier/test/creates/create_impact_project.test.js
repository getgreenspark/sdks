const App = require('../../index');
const { PROJECTS, IMPACT_TYPE_NOUNS } = require('../../projects');

const createImpact = App.creates.create_impact.operation;

const OREGON = 'a0636f61-c9a4-4e42-ad34-26155f3dd827';
const HAITI = '6b563fc1-033b-40ea-89b7-c8702b74b5af';
const CARBON_POOL = '7accc260-ab82-4c51-a959-e6736284c45a';
const GREEN_WORMS_KG = 'a1f3c8e2-7d4b-4a9c-8e21-5b6f0d9c3a18';

// A stand-in for the `z` object that records the request instead of sending it.
const fakeZ = (response = { status: 201 }) => {
  const requests = [];
  return {
    requests,
    errors: { Error },
    request: async (options) => {
      requests.push(options);
      return response;
    },
  };
};

// Resolves the action's fields the way the editor does: static fields as they are, dynamic ones
// from the current input.
const resolveInputFields = async (inputData) => {
  const resolved = await Promise.all(
    createImpact.inputFields.map((field) => (typeof field === 'function' ? field(fakeZ(), { inputData }) : field)),
  );
  return resolved.flat();
};

const requiredSlotKeys = (fields) => fields.filter((field) => /^project\d/.test(field.key) && field.required).map((field) => field.key);

const run = async (inputData, response) => {
  const z = fakeZ(response);
  await createImpact.perform(z, {
    authData: { apiKey: 'test-key' },
    inputData: {
      servers: 'https://sandbox.example.test',
      sourceId: 'source-1',
      triggerId: 'trigger-1',
      zapTriggerName: 'Shopify',
      postPurchaseEmail: false,
      ...inputData,
    },
  });
  return z.requests[0];
};

describe('creates.create_impact API errors', () => {
  const slot = { project1: OREGON, project1Amount: 1 };

  it('adds the field messages of an invalid request', async () => {
    const response = {
      status: 400,
      data: { statusCode: 400, message: ['sourceId must be a mongodb id', 'triggerId must be a mongodb id'], error: 'Bad Request' },
    };

    await expect(run(slot, response)).rejects.toThrow(
      '400, Bad Request, The server could not process the request., API message: sourceId must be a mongodb id; triggerId must be a mongodb id',
    );
  });

  it('adds a single message, read from the raw body when it is not parsed', async () => {
    const response = { status: 400, content: JSON.stringify({ statusCode: 400, message: 'INVALID_PROJECT_ID', error: 'Bad Request' }) };

    await expect(run(slot, response)).rejects.toThrow('API message: INVALID_PROJECT_ID');
  });

  it('treats every 2xx status as success', async () => {
    await expect(run(slot, { status: 202 })).resolves.toBeDefined();
    await expect(run(slot, { status: 204, content: '' })).resolves.toBeDefined();
  });

  it('keeps the fixed text when the body has no message', async () => {
    await expect(run(slot, { status: 500, content: 'upstream timeout' })).rejects.toThrow(
      /^500, Internal Server Error, The server has encountered a situation it does not know how to handle\.$/,
    );
  });
});

describe('creates.create_impact project slots', () => {
  it('sends each filled slot as its own impact, several of one type included', async () => {
    const request = await run({
      project1: OREGON,
      project1Amount: 2,
      project2: HAITI,
      project2Amount: 5,
      project3: CARBON_POOL,
      project3Amount: 3,
      project5: GREEN_WORMS_KG,
      project5Amount: '1',
    });

    expect(request.url).toBe('https://sandbox.example.test/v1/impacts/sources/source-1/triggers/trigger-1');
    expect(request.body.impactPurchases).toEqual([
      { type: 'trees', amount: 2, projectId: OREGON },
      { type: 'trees', amount: 5, projectId: HAITI },
      { type: 'carbon', amount: 3, projectId: CARBON_POOL },
      { type: 'plastic', amount: 1, projectId: GREEN_WORMS_KG },
    ]);
  });

  it('ignores a later slot whose amount was cleared to an empty or blank text', async () => {
    const request = await run({ project1: OREGON, project1Amount: '3', project2Amount: '', project3Amount: '  ' });

    expect(request.body.impactPurchases).toEqual([{ type: 'trees', amount: 3, projectId: OREGON }]);
  });

  it('rejects an amount that is not a whole number, naming its slot', async () => {
    await expect(run({ project1: OREGON, project1Amount: '1.5' })).rejects.toThrow(
      'Project 1 Amount must be a whole number of 0 or more, not 1.5.',
    );
    await expect(run({ project1: OREGON, project1Amount: 1, project3: HAITI, project3Amount: 'abc' })).rejects.toThrow(
      'Project 3 Amount must be a whole number of 0 or more, not abc.',
    );
  });

  it('rejects a negative amount before calling the API', async () => {
    const z = fakeZ();
    await expect(
      createImpact.perform(z, {
        authData: { apiKey: 'test-key' },
        inputData: { servers: 'https://sandbox.example.test', sourceId: 's', triggerId: 't', zapTriggerName: 'x', postPurchaseEmail: false, project1: OREGON, project1Amount: 2, project2: HAITI, project2Amount: -3 },
      }),
    ).rejects.toThrow('Project 2 Amount must be a whole number of 0 or more, not -3.');
    expect(z.requests).toEqual([]);
  });

  it('leaves out a slot whose amount is 0', async () => {
    const request = await run({ project1: OREGON, project1Amount: 4, project2: HAITI, project2Amount: 0 });

    expect(request.body.impactPurchases).toEqual([{ type: 'trees', amount: 4, projectId: OREGON }]);
  });

  it('rejects a slot with a project that is not in the list', async () => {
    await expect(run({ project1: OREGON, project1Amount: 1, project3: 'not-a-project', project3Amount: 1 })).rejects.toThrow(
      'Project 3 is not a project from the list: not-a-project.',
    );
  });

  it('rejects a slot with an amount but no project', async () => {
    await expect(run({ project1: OREGON, project1Amount: 1, project2Amount: 1 })).rejects.toThrow(
      'Project 2 Amount is set, but Project 2 is empty.',
    );
  });

  it('rejects a slot with a project but no amount', async () => {
    await expect(run({ project1: OREGON, project1Amount: 1, project5: HAITI })).rejects.toThrow(
      'Project 5 is set, but Project 5 Amount is empty.',
    );
  });

  it('rejects a call where every amount is 0', async () => {
    await expect(run({ project1: OREGON, project1Amount: 0 })).rejects.toThrow('All the impact purchase amounts are 0.');
  });

  it('requires only the first slot', async () => {
    const fields = await resolveInputFields({ project2Amount: 2, project4: HAITI });

    expect(requiredSlotKeys(fields)).toEqual(['project1', 'project1Amount']);
  });

  it('offers every project in each of the five Project dropdowns', async () => {
    const fields = await resolveInputFields({});
    const allProjectIds = Object.values(PROJECTS).flatMap((projects) => projects.map((project) => project.id));

    [1, 2, 3, 4, 5].forEach((slot) => {
      const dropdown = fields.find((field) => field.key === `project${slot}`);
      expect(dropdown.choices.map((choice) => choice.value)).toEqual(allProjectIds);
    });
  });

  it('names every impact type that has projects', () => {
    expect(Object.keys(IMPACT_TYPE_NOUNS).sort()).toEqual(Object.keys(PROJECTS).sort());
  });

  it('marks exactly one default project per impact type', () => {
    Object.values(PROJECTS).forEach((projects) => {
      expect(projects.filter((project) => project.default)).toHaveLength(1);
    });
  });

  it('labels every project the same way: name, then place, scale, unit and default', async () => {
    const fields = await resolveInputFields({});
    const labels = fields.find((field) => field.key === 'project1').choices.map((choice) => choice.label);

    expect(labels).toEqual(
      expect.arrayContaining([
        'Tree - EarthLungs Reforestation Projects (Kenya, default)',
        'Tree - American Forests - Oregon (USA)',
        'Carbon - Carbon Pool Project (default)',
        'Plastic - Green Worms (India, kilograms, 1 = 0.5 kg)',
        'Bees - EarthLungs Bee Project (Kenya, 1 = 20 bees, default)',
      ]),
    );
  });
});

// Projects offered in the Create Impact "Project 1" to "Project 5" dropdowns, per impact type.
// The type of a slot comes from this list, so a project missing here cannot be used.
// Sandbox and Production share project IDs, so one list serves both servers.
// Keep it in step with the approved projects of GET /v1/projects: the introduce-project skill in
// the monorepo adds new projects here.
// The API multiplies an amount by the project's `unit`. When that unit is not 1, the label says what
// one counts as, such as "(1 = 0.5 kg)".
const PROJECTS = {
  trees: [
    { id: 'c6e4b1bf-843e-4859-bc85-c3b764f507e6', label: 'EarthLungs Reforestation Projects (default)' },
    { id: 'a0636f61-c9a4-4e42-ad34-26155f3dd827', label: 'American Forests - Oregon' },
    { id: '7b726bbc-b121-4432-96d8-30d507a19664', label: 'American Forests - Florida' },
    { id: '6b563fc1-033b-40ea-89b7-c8702b74b5af', label: 'Mother Trees - Haiti' },
    { id: 'fed92a6e-1842-43bc-9510-a8b93e7d910a', label: 'City of Sudbury' },
    { id: '14f00fb9-3a8e-4b36-9385-ddb606d3bb41', label: 'SamaÚma - Mangrove Restoration' },
    { id: 'fb7e38cb-df83-446c-beac-1bf60a1598bf', label: 'Symagine Solutions - West Bengal' },
  ],
  carbon: [
    { id: '7accc260-ab82-4c51-a959-e6736284c45a', label: 'Carbon Pool Project (default)' },
    { id: 'ca724c03-6e8b-4c17-800d-80177ede64c7', label: 'UN Project 9933 - Improved Cook Stoves in Malawi' },
    { id: 'ad2dd565-c711-48d5-bb43-85d8a41fd369', label: 'UN Project 7980 - Wind Power' },
  ],
  plastic: [
    { id: '878b8123-423b-4f73-a6f0-71c8acfd8a60', label: 'Nusabersih - bottles (default)' },
    { id: '6bf7975f-37c5-4b7a-9909-5eb0005c1f11', label: 'Nusabersih - kilograms (1 = 0.5 kg)' },
    { id: 'f0b3e3b9-03d7-46b9-9d0d-a3d71010e7c7', label: 'Green Worms - bottles' },
    { id: 'a1f3c8e2-7d4b-4a9c-8e21-5b6f0d9c3a18', label: 'Green Worms - kilograms (1 = 0.5 kg)' },
  ],
  kelp: [{ id: '9deda055-cd6d-4ebe-b343-4c9b73ccf2d6', label: 'Coastal Kelp (default)' }],
  bees: [{ id: 'bd5df270-6223-46e1-baf1-04d7e20f429f', label: 'EarthLungs Bee Project (1 = 20 bees) (default)' }],
  water: [{ id: '6b0add6d-246f-4a22-a072-3469eb65b225', label: 'The Water Project (default)' }],
};

const IMPACT_TYPE_NOUNS = {
  trees: 'Tree',
  carbon: 'Carbon',
  plastic: 'Plastic',
  kelp: 'Kelp',
  bees: 'Bees',
  water: 'Water',
};

module.exports = { PROJECTS, IMPACT_TYPE_NOUNS };

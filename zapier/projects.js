// Projects offered in the Create Impact "Project 1" to "Project 5" dropdowns, per impact type.
// The type of a slot comes from this list, so a project missing here cannot be used.
// Sandbox and Production share project IDs, so one list serves both servers.
// Keep it in step with the approved projects of GET /v1/projects: the introduce-project skill in
// the monorepo adds new projects here.
//
// Each project's label is built from its fields, as "<name> (<place>, <scale>, 1 = <perAmount>, default)",
// leaving out the parts a project does not have:
// - name: the project name before the colon, as GET /v1/projects returns it
// - place: its countries, as GET /v1/projects returns them
// - scale: only for a project with another scale of the same project, such as bottles and kilograms
// - perAmount: only when the project's `unit` is not 1, since the API multiplies an amount by it
// - default: only on the type's default project
const PROJECTS = {
  trees: [
    { id: 'c6e4b1bf-843e-4859-bc85-c3b764f507e6', name: 'EarthLungs Reforestation Projects', place: 'Kenya', default: true },
    { id: 'a0636f61-c9a4-4e42-ad34-26155f3dd827', name: 'American Forests - Oregon', place: 'USA' },
    { id: '7b726bbc-b121-4432-96d8-30d507a19664', name: 'American Forests - Florida', place: 'USA' },
    { id: '6b563fc1-033b-40ea-89b7-c8702b74b5af', name: 'Mother Trees', place: 'Haiti' },
    { id: 'fed92a6e-1842-43bc-9510-a8b93e7d910a', name: 'City of Sudbury', place: 'Canada' },
    { id: '14f00fb9-3a8e-4b36-9385-ddb606d3bb41', name: 'SamaÚma', place: 'Brazil' },
    { id: 'fb7e38cb-df83-446c-beac-1bf60a1598bf', name: 'Symagine Solutions', place: 'India' },
  ],
  // Carbon is offered through the Carbon Pool only, not the UNFCCC marketplace projects.
  carbon: [{ id: '7accc260-ab82-4c51-a959-e6736284c45a', name: 'Carbon Pool Project', default: true }],
  plastic: [
    { id: '878b8123-423b-4f73-a6f0-71c8acfd8a60', name: 'Nusabersih', place: 'Indonesia', scale: 'bottles', default: true },
    { id: '6bf7975f-37c5-4b7a-9909-5eb0005c1f11', name: 'Nusabersih', place: 'Indonesia', scale: 'kilograms', perAmount: '0.5 kg' },
    { id: 'f0b3e3b9-03d7-46b9-9d0d-a3d71010e7c7', name: 'Green Worms', place: 'India', scale: 'bottles' },
    { id: 'a1f3c8e2-7d4b-4a9c-8e21-5b6f0d9c3a18', name: 'Green Worms', place: 'India', scale: 'kilograms', perAmount: '0.5 kg' },
  ],
  kelp: [{ id: '9deda055-cd6d-4ebe-b343-4c9b73ccf2d6', name: 'Coastal Kelp', place: 'Canada', default: true }],
  bees: [{ id: 'bd5df270-6223-46e1-baf1-04d7e20f429f', name: 'EarthLungs Bee Project', place: 'Kenya', perAmount: '20 bees', default: true }],
  water: [{ id: '6b0add6d-246f-4a22-a072-3469eb65b225', name: 'The Water Project', place: 'Kenya and Sierra Leone', default: true }],
  turtles: [
    { id: 'c3722de8-440d-41fa-826b-2bbf84874b40', name: 'Sea Turtle Conservancy - Tortuguero', place: 'Costa Rica', default: true },
    { id: '0eae7485-555f-4762-b9c9-976d1c0b93f2', name: 'Sea Turtle Conservancy - Soropta Beach', place: 'Panama' },
  ],
};

const IMPACT_TYPE_NOUNS = {
  trees: 'Tree',
  carbon: 'Carbon',
  plastic: 'Plastic',
  kelp: 'Kelp',
  bees: 'Bees',
  water: 'Water',
  turtles: 'Turtles',
};

const projectLabel = (project) => {
  const details = [
    project.place,
    project.scale,
    project.perAmount && `1 = ${project.perAmount}`,
    project.default && 'default',
  ].filter(Boolean);
  return details.length ? `${project.name} (${details.join(', ')})` : project.name;
};

module.exports = { PROJECTS, IMPACT_TYPE_NOUNS, projectLabel };

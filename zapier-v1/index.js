const authentication = require('./authentication');
const environmentSelectorDataTrigger = require('./triggers/environment_selector_data.js');
const createImpactCreate = require('./creates/create_impact.js');

module.exports = {
  version: require('./package.json').version,
  platformVersion: require('zapier-platform-core').version,
  authentication: authentication,
  creates: { [createImpactCreate.key]: createImpactCreate },
  triggers: {
    [environmentSelectorDataTrigger.key]: environmentSelectorDataTrigger,
  },
  flags: { skipThrowForStatus: true },
};

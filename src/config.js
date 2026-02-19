import Conf from 'conf';

const conf = new Conf({
  projectName: 'ktmcp-izettle',
  schema: {
    apiKey: {
      type: 'string',
      default: '',
    },
    orgId: {
      type: 'string',
      default: '',
    },
  },
});

export const config = {
  get(key) {
    return conf.get(key);
  },

  set(key, value) {
    conf.set(key, value);
  },

  getAll() {
    return {
      apiKey: conf.get('apiKey'),
      orgId: conf.get('orgId'),
    };
  },

  setApiKey(apiKey) {
    conf.set('apiKey', apiKey);
  },

  setOrgId(orgId) {
    conf.set('orgId', orgId);
  },

  getApiKey() {
    return conf.get('apiKey');
  },

  getOrgId() {
    return conf.get('orgId');
  },

  isConfigured() {
    const apiKey = conf.get('apiKey');
    const orgId = conf.get('orgId');
    return Boolean(apiKey && apiKey.trim() !== '' && orgId && orgId.trim() !== '');
  },

  clear() {
    conf.clear();
  },

  get path() {
    return conf.path;
  },
};

const cds = require('@sap/cds');

module.exports = class MyService extends cds.ApplicationService {
  async init() {

    await super.init();

  }
};
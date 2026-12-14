const assert = require("node:assert/strict");
const { after, describe, it } = require("node:test");

let moduleDefinition;
const originalModule = globalThis.Module;
const originalLog = globalThis.Log;
const originalDocument = globalThis.document;

globalThis.Module = {
  register (name, definition) {
    moduleDefinition = definition;
  }
};
globalThis.Log = { info: () => null };
globalThis.document = {
  createElement (tagName) {
    return {
      tagName,
      textContent: "",
      children: [],
      appendChild (child) {
        this.children.push(child);
        return child;
      },
      append (value) {
        this.children.push(value);
      }
    };
  }
};

require("../MMM-PublicTransportBerlin.js");

after(() => {
  globalThis.Module = originalModule;
  globalThis.Log = originalLog;
  globalThis.document = originalDocument;
});

function createModuleContext (stationName) {
  return {
    config: {
      stationName,
      showDirection: false
    },
    stationName: "Fetched station",
    translate (key) {
      return key;
    }
  };
}

describe("MMM-PublicTransportBerlin heading", () => {
  it("uses the configured station name", () => {
    const heading = moduleDefinition.getHeading.call(
      createModuleContext("Configured station")
    );

    assert.equal(heading.textContent, "Configured station");
  });

  it("falls back to the fetched station name", () => {
    const heading = moduleDefinition.getHeading.call(createModuleContext(""));

    assert.equal(heading.textContent, "Fetched station");
  });
});

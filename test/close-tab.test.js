const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../main.js"), "utf8");

function loadPlugin() {
  const module = { exports: {} };
  vm.runInNewContext(source, {
    module,
    require: () => ({ Plugin: class {} }),
  });

  const plugin = new module.exports();
  const workspace = {
    leftSplit: {},
    rightSplit: {},
    rootSplit: {},
    getMostRecentLeaf(root) {
      assert.equal(root, this.rootSplit);
      return this.editorLeaf;
    },
    setActiveLeaf(leaf, options) {
      assert.equal(options.focus, true);
      this.activeLeaf = leaf;
    },
  };
  const original = function (checking) {
    if (!workspace.activeLeaf) return false;
    if (!checking) workspace.activeLeaf.detach();
    return true;
  };
  const command = { checkCallback: original };
  plugin.app = {
    workspace,
    commands: {
      findCommand(id) {
        assert.equal(id, "workspace:close");
        return command;
      },
    },
  };
  plugin.register = (cleanup) => { plugin.unload = cleanup; };
  plugin.onload();
  return { command, original, plugin, workspace };
}

test("the close command focuses and closes the most recent editor tab from either sidebar", () => {
  const { command, workspace } = loadPlugin();
  for (const sidebar of [workspace.leftSplit, workspace.rightSplit]) {
    const sidebarLeaf = {
      getRoot: () => sidebar,
      detach() { assert.fail("The command tried to close a sidebar"); },
    };
    let editorClosed = false;
    workspace.editorLeaf = {
      getRoot: () => workspace.rootSplit,
      detach() { editorClosed = true; },
    };
    workspace.activeLeaf = sidebarLeaf;
    assert.equal(command.checkCallback(true), true);
    assert.equal(workspace.activeLeaf, sidebarLeaf);
    assert.equal(editorClosed, false);
    assert.equal(command.checkCallback(false), true);
    assert.equal(workspace.activeLeaf, workspace.editorLeaf);
    assert.equal(editorClosed, true);
  }
});

test("the close command protects the sidebar if there is no editor tab or focus cannot move", () => {
  const { command, workspace } = loadPlugin();
  const sidebarLeaf = {
    getRoot: () => workspace.rightSplit,
    detach() { assert.fail("The command tried to close a sidebar"); },
  };
  workspace.activeLeaf = sidebarLeaf;
  assert.equal(command.checkCallback(false), true);
  assert.equal(workspace.activeLeaf, sidebarLeaf);

  workspace.editorLeaf = { getRoot: () => workspace.rootSplit };
  workspace.setActiveLeaf = () => {};
  assert.equal(command.checkCallback(false), true);
  assert.equal(workspace.activeLeaf, sidebarLeaf);
});

test("the native command still handles editor tabs and absent focus", () => {
  const { command, workspace } = loadPlugin();
  assert.equal(command.checkCallback(false), false);
  let closed = false;
  workspace.activeLeaf = {
    getRoot: () => workspace.rootSplit,
    detach() { closed = true; },
  };
  assert.equal(command.checkCallback(true), true);
  assert.equal(closed, false);
  assert.equal(command.checkCallback(false), true);
  assert.equal(closed, true);
});

test("unloading restores the original command unless it has been replaced", () => {
  const { command, original, plugin } = loadPlugin();
  plugin.unload();
  assert.equal(command.checkCallback, original);
  plugin.onload();
  const replacement = () => false;
  command.checkCallback = replacement;
  plugin.unload();
  assert.equal(command.checkCallback, replacement);
});

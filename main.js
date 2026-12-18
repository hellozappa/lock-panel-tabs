const { Plugin } = require("obsidian");

const CLOSE_TAB_COMMAND = "workspace:close";

module.exports = class LockPanelTabsPlugin extends Plugin {
  onload() {
    const { commands, workspace } = this.app;
    const command = commands.findCommand(CLOSE_TAB_COMMAND);
    const original = command?.checkCallback;

    if (typeof original !== "function") {
      console.warn("Lock Panel Tabs could not find Obsidian's Close current tab command.");
      return;
    }

    const guardedClose = function (...args) {
      const root = workspace.activeLeaf?.getRoot();
      if (root && (root === workspace.leftSplit || root === workspace.rightSplit)) {
        const [checking] = args;
        if (checking) return true;

        const editorLeaf = workspace.getMostRecentLeaf(workspace.rootSplit);
        // Consume the shortcut if there is no editor tab to close.
        if (!editorLeaf) return true;

        workspace.setActiveLeaf(editorLeaf, { focus: true });
        if (workspace.activeLeaf !== editorLeaf) return true;
      }
      return original.apply(this, args);
    };

    command.checkCallback = guardedClose;
    this.register(() => {
      if (command.checkCallback === guardedClose) {
        command.checkCallback = original;
      }
    });
  }
};

// Storage management for Chrome extension
// Handles all data persistence using chrome.storage.local

const Storage = {
  // Default data structure
  defaults: {
    projectFolders: [],
    rules: [],
    learningData: {},
    preferences: {
      autoSaveDelay: 2500, // 2.5 seconds
      showNotifications: true
    }
  },

  // Initialize storage with defaults
  async init() {
    const data = await chrome.storage.local.get(null);
    const initialized = { ...this.defaults, ...data };
    await chrome.storage.local.set(initialized);
    return initialized;
  },

  // Get all data
  async getAll() {
    return await chrome.storage.local.get(null);
  },

  // Get project folders
  async getProjectFolders() {
    const data = await chrome.storage.local.get('projectFolders');
    return data.projectFolders || [];
  },

  // Save project folders
  async saveProjectFolders(folders) {
    await chrome.storage.local.set({ projectFolders: folders });
  },

  // Add a project folder
  async addProjectFolder(folderName) {
    const folders = await this.getProjectFolders();
    if (!folders.find(f => f.name === folderName)) {
      folders.push({
        name: folderName,
        path: folderName, // Will be created in Downloads/folderName
        fileCount: 0,
        createdAt: Date.now()
      });
      await this.saveProjectFolders(folders);
    }
    return folders;
  },

  // Delete a project folder
  async deleteProjectFolder(folderName) {
    const folders = await this.getProjectFolders();
    const filtered = folders.filter(f => f.name !== folderName);
    await this.saveProjectFolders(filtered);
    return filtered;
  },

  // Update folder file count
  async updateFolderCount(folderName, increment = 1) {
    const folders = await this.getProjectFolders();
    const folder = folders.find(f => f.name === folderName);
    if (folder) {
      folder.fileCount = (folder.fileCount || 0) + increment;
      await this.saveProjectFolders(folders);
    }
  },

  // Get rules
  async getRules() {
    const data = await chrome.storage.local.get('rules');
    return data.rules || [];
  },

  // Save a rule
  async saveRule(rule) {
    const rules = await this.getRules();
    // Check if rule already exists
    const existingIndex = rules.findIndex(r => 
      r.type === rule.type && 
      r.pattern === rule.pattern
    );
    if (existingIndex >= 0) {
      rules[existingIndex] = rule;
    } else {
      rules.push(rule);
    }
    await chrome.storage.local.set({ rules });
    return rules;
  },

  // Delete a rule
  async deleteRule(ruleId) {
    const rules = await this.getRules();
    const filtered = rules.filter(r => r.id !== ruleId);
    await chrome.storage.local.set({ rules: filtered });
    return filtered;
  },

  // Get learning data
  async getLearningData() {
    const data = await chrome.storage.local.get('learningData');
    return data.learningData || {};
  },

  // Record a user correction (when they change the proposed folder)
  async recordCorrection(filename, proposedFolder, actualFolder, url) {
    const learningData = await this.getLearningData();
    const key = `${filename}_${url}`;
    
    if (!learningData[key]) {
      learningData[key] = [];
    }
    
    learningData[key].push({
      proposedFolder,
      actualFolder,
      timestamp: Date.now()
    });
    
    await chrome.storage.local.set({ learningData });
  },

  // Get preferences
  async getPreferences() {
    const data = await chrome.storage.local.get('preferences');
    return { ...this.defaults.preferences, ...data.preferences };
  },

  // Save preferences
  async savePreferences(preferences) {
    await chrome.storage.local.set({ preferences });
  }
};



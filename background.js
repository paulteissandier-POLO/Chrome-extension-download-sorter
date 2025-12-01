// Background service worker for download interception
// Simple category-based sorting with easy custom folder override

// Import required modules
importScripts('storage.js', 'utils.js');

// Default category folders (always available)
const DEFAULT_CATEGORIES = ['Documents', 'Photos', 'Videos', 'Music', 'Code', 'Archives'];

// Initialize storage and create default folders on install
chrome.runtime.onInstalled.addListener(async () => {
  await Storage.init();
  
  // Auto-create default category folders if they don't exist
  const existingFolders = await Storage.getProjectFolders();
  const existingNames = existingFolders.map(f => f.name);
  
  for (const category of DEFAULT_CATEGORIES) {
    if (!existingNames.includes(category)) {
      await Storage.addProjectFolder(category);
    }
  }
  
  await loadCache();
  console.log('Auto Download Sorter initialized with default category folders');
});

// Track active downloads
const pendingDownloads = new Map();
const downloadDecisions = new Map(); // Store user decisions for downloads

// Cache for quick synchronous access
let foldersCache = [];

// Load cache on startup
async function loadCache() {
  foldersCache = await Storage.getProjectFolders();
}

// Simple category-based folder suggestion (synchronous)
function getCategoryFolder(filename, mimeType) {
  // Use Utils to get category
  const category = Utils.getFileTypeCategory(mimeType, filename);
  
  // Check if category folder exists in cache
  const categoryFolder = foldersCache.find(f => f.name === category);
  if (categoryFolder) {
    return category;
  }
  
  // If category folder doesn't exist, create it (but we can't do async here)
  // So we'll just return the category name - Chrome will create the path
  // and we'll create the folder record asynchronously
  return category;
}

// Intercept downloads BEFORE they're saved
chrome.downloads.onDeterminingFilename.addListener((downloadItem, suggest) => {
  try {
    const { id, filename, url, mimeType } = downloadItem;
    
    // Check if user made a decision
    if (downloadDecisions.has(id)) {
      const decision = downloadDecisions.get(id);
      if (decision.folderName) {
        suggest({ filename: `${decision.folderName}/${filename}` });
        downloadDecisions.delete(id);
        // Update count asynchronously
        Storage.updateFolderCount(decision.folderName);
        return;
      } else {
        // User chose default Downloads folder
        suggest({ filename: filename });
        downloadDecisions.delete(id);
        return;
      }
    }

    // Get category folder
    const categoryFolder = getCategoryFolder(filename, mimeType || '');
    
    // Store for tracking
    pendingDownloads.set(id, {
      id,
      filename,
      url,
      mimeType,
      suggestedFolder: categoryFolder,
      timestamp: Date.now()
    });

    // Ensure folder exists in storage (async, but we'll use the folder anyway)
    ensureFolderExists(categoryFolder);

    // Apply category folder
    if (categoryFolder) {
      suggest({ filename: `${categoryFolder}/${filename}` });
      // Update count and show notification asynchronously
      Storage.updateFolderCount(categoryFolder);
      showDownloadNotificationAsync(id, filename, categoryFolder);
    } else {
      // Fallback to default
      suggest({ filename: filename });
    }
  } catch (error) {
    console.error('Error in onDeterminingFilename:', error);
    // Fallback to default
    suggest({ filename: downloadItem.filename });
  }
});

// Ensure folder exists in storage (create if needed)
async function ensureFolderExists(folderName) {
  const folders = await Storage.getProjectFolders();
  if (!folders.find(f => f.name === folderName)) {
    await Storage.addProjectFolder(folderName);
    // Reload cache
    await loadCache();
  }
}

// Show notification asynchronously
async function showDownloadNotificationAsync(downloadId, filename, folderName) {
  const preferences = await Storage.getPreferences();
  if (!preferences.showNotifications) return;

  const notificationId = `download_${downloadId}`;
  const shortFilename = filename.length > 30 ? filename.substring(0, 30) + '...' : filename;
  
  chrome.notifications.create(notificationId, {
    type: 'basic',
    iconUrl: 'icons/icon48.png',
    title: 'Download Sorter',
    message: `Saving "${shortFilename}" to: ${folderName}`,
    buttons: [
      { title: 'Change' },
      { title: 'OK' }
    ],
    requireInteraction: false
  }, (createdId) => {
    if (chrome.runtime.lastError) {
      console.error('Notification error:', chrome.runtime.lastError);
      return;
    }
    
    // Handle button clicks
    const buttonListener = (notifId, buttonIndex) => {
      if (notifId === createdId) {
        if (buttonIndex === 0) {
          // Change button - open popup so user can change folder
          chrome.action.openPopup();
        }
        chrome.notifications.clear(notifId);
        chrome.notifications.onButtonClicked.removeListener(buttonListener);
      }
    };
    
    chrome.notifications.onButtonClicked.addListener(buttonListener);
    
    // Auto-clear after 5 seconds
    setTimeout(() => {
      chrome.notifications.clear(createdId);
      chrome.notifications.onButtonClicked.removeListener(buttonListener);
    }, 5000);
  });
}

// Listen for download state changes
chrome.downloads.onChanged.addListener(async (downloadDelta) => {
  const { id, state } = downloadDelta;
  
  if (state && state.current === 'complete') {
    // Download completed - clean up
    pendingDownloads.delete(id);
  }
});

// Change download folder (called from popup)
async function changeDownloadFolder(downloadId, folderName) {
  // Store decision for this download
  downloadDecisions.set(downloadId, { folderName });
  
  // Ensure the folder exists
  if (folderName) {
    await ensureFolderExists(folderName);
  }
  
  // Try to change the download path if it's still in progress
  try {
    const downloads = await new Promise((resolve) => {
      chrome.downloads.search({ id: downloadId }, resolve);
    });

    if (downloads.length === 0) return false;
    const download = downloads[0];

    // If download is very early, we might be able to affect it
    // But onDeterminingFilename already fired, so we can't change it mid-download
    // The decision will be stored for the next time this file is downloaded
    // For now, we'll just record that user wants this folder
    
    return true;
  } catch (error) {
    console.error('Error changing download folder:', error);
    return false;
  }
}

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'changeDownloadFolder') {
    const { downloadId, folderName } = request;
    changeDownloadFolder(downloadId, folderName).then((success) => {
      sendResponse({ success });
    });
    return true;
  }

  if (request.action === 'getPendingDownloads') {
    sendResponse({ downloads: Array.from(pendingDownloads.values()) });
    return false;
  }

  if (request.action === 'cancelPendingDownload') {
    const { downloadId } = request;
    pendingDownloads.delete(downloadId);
    downloadDecisions.delete(downloadId);
    sendResponse({ success: true });
    return false;
  }

  if (request.action === 'getDownloadInfo') {
    const { downloadId } = request;
    const pending = pendingDownloads.get(downloadId);
    sendResponse({ download: pending || null });
    return false;
  }

  if (request.action === 'refreshCache') {
    loadCache().then(() => {
      sendResponse({ success: true });
    });
    return true;
  }
});

// Load cache on startup
loadCache().then(() => {
  console.log('Cache loaded:', foldersCache.length, 'folders');
});

// Reload cache when storage changes (user adds/removes folders)
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.projectFolders) {
    loadCache().then(() => {
      console.log('Cache reloaded after folder change');
    });
  }
});

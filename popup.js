// Popup functionality and UI interactions

// Initialize popup when opened
document.addEventListener('DOMContentLoaded', async () => {
  await Storage.init();
  await loadProjectFolders();
  await loadActiveDownloads();
  await loadRecentDownloads();
  setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
  // Add folder button
  document.getElementById('addFolderBtn').addEventListener('click', () => {
    openAddFolderModal();
  });

  // Save folder button
  document.getElementById('saveFolderBtn').addEventListener('click', async () => {
    await saveNewFolder();
  });

  // Cancel folder button
  document.getElementById('cancelFolderBtn').addEventListener('click', () => {
    closeAddFolderModal();
  });

  // Change folder modal
  document.getElementById('saveChangeBtn').addEventListener('click', async () => {
    await saveFolderChange();
  });

  document.getElementById('cancelChangeBtn').addEventListener('click', () => {
    closeChangeFolderModal();
  });

  // Close modals on X click
  document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal');
      if (modal) {
        modal.style.display = 'none';
      }
    });
  });

  // Close modals on outside click
  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
      e.target.style.display = 'none';
    }
  });
}

// Load and display project folders
async function loadProjectFolders() {
  const folders = await Storage.getProjectFolders();
  const foldersList = document.getElementById('projectFoldersList');

  if (folders.length === 0) {
    foldersList.innerHTML = '<p class="empty-state">No project folders yet. Add one to get started!</p>';
    return;
  }

  // Separate category folders from custom folders
  const categoryFolders = ['Documents', 'Photos', 'Videos', 'Music', 'Code', 'Archives'];
  const categoryFolderList = folders.filter(f => categoryFolders.includes(f.name));
  const customFolderList = folders.filter(f => !categoryFolders.includes(f.name));

  let html = '';
  
  // Category folders section
  if (categoryFolderList.length > 0) {
    html += '<div style="margin-bottom: 15px;"><strong style="font-size: 12px; color: #666; text-transform: uppercase;">Category Folders</strong></div>';
    html += categoryFolderList.map(folder => `
      <div class="folder-item" data-folder="${folder.name}">
        <div class="folder-info">
          <div class="folder-name">📁 ${folder.name}</div>
          <div class="folder-stats">${folder.fileCount || 0} files</div>
        </div>
        <div class="folder-actions">
          <span style="font-size: 11px; color: #999;">Auto-sorted</span>
        </div>
      </div>
    `).join('');
  }
  
  // Custom folders section
  if (customFolderList.length > 0) {
    html += '<div style="margin-top: 20px; margin-bottom: 15px;"><strong style="font-size: 12px; color: #666; text-transform: uppercase;">Custom Folders</strong></div>';
    html += customFolderList.map(folder => `
      <div class="folder-item" data-folder="${folder.name}">
        <div class="folder-info">
          <div class="folder-name">📁 ${folder.name}</div>
          <div class="folder-stats">${folder.fileCount || 0} files</div>
        </div>
        <div class="folder-actions">
          <button class="btn btn-secondary btn-small delete-folder-btn" data-folder="${folder.name}">Delete</button>
        </div>
      </div>
    `).join('');
  }

  foldersList.innerHTML = html;

  // Add delete listeners (only for custom folders)
  document.querySelectorAll('.delete-folder-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const folderName = e.target.dataset.folder;
      if (confirm(`Delete folder "${folderName}"? This won't delete the files, just remove the folder from the list.`)) {
        await Storage.deleteProjectFolder(folderName);
        await loadProjectFolders();
        // Refresh background cache
        chrome.runtime.sendMessage({ action: 'refreshCache' });
      }
    });
  });
}

// Load active downloads
async function loadActiveDownloads() {
  // Get pending downloads from background
  chrome.runtime.sendMessage({ action: 'getPendingDownloads' }, (response) => {
    const downloads = response?.downloads || [];
    const downloadsList = document.getElementById('activeDownloadsList');
    const section = document.getElementById('activeDownloadsSection');

    if (downloads.length === 0) {
      downloadsList.innerHTML = '<p class="empty-state">No active downloads</p>';
      section.style.display = 'none';
      return;
    }

    section.style.display = 'block';
    downloadsList.innerHTML = downloads.map(download => {
      const statusClass = download.state === 'complete' ? 'completed' : 'downloading';
      return `
        <div class="download-item ${statusClass}" data-id="${download.id}">
          <div class="download-info">
            <div class="download-filename">${download.filename}</div>
            <div class="download-folder">→ ${download.suggestedFolder || 'Downloads'}</div>
          </div>
          <div class="download-actions">
            <button class="btn btn-primary btn-small change-folder-btn" data-id="${download.id}" data-filename="${download.filename}">Change</button>
          </div>
        </div>
      `;
    }).join('');

    // Add change folder listeners
    document.querySelectorAll('.change-folder-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const downloadId = parseInt(e.target.dataset.id);
        const filename = e.target.dataset.filename;
        openChangeFolderModal(downloadId, filename);
      });
    });
  });
}

// Load recent downloads
async function loadRecentDownloads() {
  // Get recent downloads from Chrome
  chrome.downloads.search({ limit: 10, orderBy: ['-startTime'] }, async (downloads) => {
    const recentList = document.getElementById('recentDownloadsList');
    const section = document.getElementById('recentDownloadsSection');

    if (downloads.length === 0) {
      recentList.innerHTML = '<p class="empty-state">No recent downloads</p>';
      section.style.display = 'none';
      return;
    }

    section.style.display = 'block';
    recentList.innerHTML = downloads.slice(0, 5).map(download => {
      const statusClass = download.state === 'complete' ? 'completed' : download.state === 'interrupted' ? 'paused' : 'downloading';
      const statusText = download.state === 'complete' ? 'Completed' : download.state === 'interrupted' ? 'Paused' : 'Downloading';
      
      return `
        <div class="download-item ${statusClass}">
          <div class="download-info">
            <div class="download-filename">${download.filename.split('/').pop()}</div>
            <div class="download-folder">
              <span class="status-badge ${statusClass}">${statusText}</span>
              ${download.totalBytes ? ` • ${formatBytes(download.totalBytes)}` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');
  });
}

// Open add folder modal
function openAddFolderModal() {
  const modal = document.getElementById('addFolderModal');
  const input = document.getElementById('folderNameInput');
  modal.style.display = 'block';
  input.value = '';
  input.focus();
}

// Close add folder modal
function closeAddFolderModal() {
  document.getElementById('addFolderModal').style.display = 'none';
}

// Save new folder
async function saveNewFolder() {
  const input = document.getElementById('folderNameInput');
  const folderName = input.value.trim();

  if (!folderName) {
    alert('Please enter a folder name');
    return;
  }

  if (folderName.includes('/') || folderName.includes('\\')) {
    alert('Folder name cannot contain slashes');
    return;
  }

  await Storage.addProjectFolder(folderName);
  await loadProjectFolders();
  // Refresh background cache
  chrome.runtime.sendMessage({ action: 'refreshCache' });
  closeAddFolderModal();
}

// Open change folder modal
async function openChangeFolderModal(downloadId, filename) {
  const modal = document.getElementById('changeFolderModal');
  const select = document.getElementById('folderSelect');
  const fileNameDisplay = document.getElementById('changeFolderFileName');
  const createFolderSection = document.getElementById('createFolderSection');
  const newFolderInput = document.getElementById('newFolderNameInput');
  const createToggleBtn = document.getElementById('createFolderToggleBtn');
  
  fileNameDisplay.textContent = filename;
  
  // Load folders into select - separate category and custom folders
  const folders = await Storage.getProjectFolders();
  const categoryFolders = ['Documents', 'Photos', 'Videos', 'Music', 'Code', 'Archives'];
  const customFolders = folders.filter(f => !categoryFolders.includes(f.name));
  
  select.innerHTML = '<option value="">Default Downloads</option>' +
    '<optgroup label="Category Folders">' +
    categoryFolders.map(cat => {
      const folder = folders.find(f => f.name === cat);
      return folder ? `<option value="${cat}">${cat}</option>` : '';
    }).filter(Boolean).join('') +
    '</optgroup>' +
    (customFolders.length > 0 ? '<optgroup label="Custom Folders">' +
    customFolders.map(f => `<option value="${f.name}">${f.name}</option>`).join('') +
    '</optgroup>' : '');
  
  select.dataset.downloadId = downloadId;
  
  // Reset create folder section
  createFolderSection.style.display = 'none';
  newFolderInput.value = '';
  createToggleBtn.textContent = '+ Create New Folder';
  createToggleBtn.onclick = () => {
    if (createFolderSection.style.display === 'none') {
      createFolderSection.style.display = 'block';
      newFolderInput.focus();
      createToggleBtn.textContent = 'Cancel';
    } else {
      createFolderSection.style.display = 'none';
      newFolderInput.value = '';
      createToggleBtn.textContent = '+ Create New Folder';
    }
  };
  
  modal.style.display = 'block';
  select.focus();
}

// Close change folder modal
function closeChangeFolderModal() {
  document.getElementById('changeFolderModal').style.display = 'none';
}

// Save folder change
async function saveFolderChange() {
  const select = document.getElementById('folderSelect');
  const newFolderInput = document.getElementById('newFolderNameInput');
  const downloadId = parseInt(select.dataset.downloadId);
  
  // Check if user is creating a new folder
  let folderName = select.value;
  if (newFolderInput.value.trim()) {
    folderName = newFolderInput.value.trim();
    
    // Validate folder name
    if (folderName.includes('/') || folderName.includes('\\')) {
      alert('Folder name cannot contain slashes');
      return;
    }
    
    // Create the new folder
    await Storage.addProjectFolder(folderName);
    await loadProjectFolders();
    chrome.runtime.sendMessage({ action: 'refreshCache' });
  }

  chrome.runtime.sendMessage({
    action: 'changeDownloadFolder',
    downloadId: downloadId,
    folderName: folderName
  }, (response) => {
    if (response?.success) {
      closeChangeFolderModal();
      loadActiveDownloads();
    }
  });
}

// Format bytes to human readable
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Refresh data periodically
setInterval(() => {
  loadActiveDownloads();
  loadRecentDownloads();
}, 2000);


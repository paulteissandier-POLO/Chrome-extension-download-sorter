# Auto Download Sorter Chrome Extension

A Chrome extension that automatically organizes your downloads into project folders using smart pattern matching. No API required - everything runs locally in your browser!

## Features

- **Smart Automatic Sorting**: Automatically suggests the right folder for each download based on:
  - File name keywords (dissertation, thesis, work, etc.)
  - File types (PDFs, images, code files, videos)
  - Source website patterns (GitHub, academic sites, etc.)
  - Your past choices (learns from your corrections)

- **Beautiful Popup Interface**: 
  - View active downloads
  - Manage project folders
  - See recent download history
  - Change download destinations on the fly

- **Manual Control**: 
  - Change folder before download completes
  - Add/edit/delete project folders
  - Set up custom rules for automatic sorting

- **Learning System**: 
  - Remembers when you correct its suggestions
  - Gets smarter over time
  - All data stored locally (private and secure)

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `auto-download-sorter` folder
5. The extension is now installed!

## Setup

1. Click the extension icon in your Chrome toolbar
2. Click "+ Add Folder" to create your first project folder (e.g., "Dissertation", "Work Projects")
3. Start downloading files - the extension will automatically suggest the right folder!

## How It Works

### Automatic Sorting

When you download a file:
1. Extension analyzes the filename, type, and source
2. Suggests the best project folder
3. Shows a notification: "Saving to: [Folder Name]"
4. Auto-saves after 2.5 seconds if you don't change it
5. Click "Change" in the notification to pick a different folder

### Pattern Matching

The extension recognizes patterns like:
- Files with "dissertation" or "thesis" → Dissertation folder
- PDFs → Documents folder (or Dissertation if name suggests academic)
- Images → Photos folder
- Code files from GitHub → Code Projects folder
- And more based on your usage!

### Project Folders

- Project folders are created as subfolders in your Downloads directory
- Example: `Downloads/Dissertation/research_paper.pdf`
- You can add as many folders as you need
- Each folder tracks how many files it contains

## Usage Tips

1. **Create folders first**: Add your project folders before downloading files
2. **Let it learn**: The extension gets better as you use it and correct its suggestions
3. **Use the popup**: Click the extension icon to see active downloads and manage folders
4. **Change on the fly**: Click "Change" in notifications or the popup to redirect downloads

## File Structure

```
auto-download-sorter/
├── manifest.json       # Extension configuration
├── background.js      # Download interception logic
├── popup.html         # Popup interface
├── popup.js           # Popup functionality
├── popup.css          # Styling
├── storage.js         # Data persistence
├── utils.js           # Pattern matching logic
├── icons/             # Extension icons
└── README.md          # This file
```

## Icons

You need to add icon files to the `icons/` directory:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

You can create these using any image editor or use placeholder images for testing.

## Permissions

The extension requires:
- **downloads**: To intercept and organize downloads
- **storage**: To save your folders and preferences
- **notifications**: To show download notifications

All data is stored locally - nothing is sent to the internet.

## Troubleshooting

**Downloads not being sorted?**
- Make sure you've created at least one project folder
- Check that the extension is enabled in `chrome://extensions/`

**Can't change download folder?**
- The extension works best when you change the folder before the download completes
- For in-progress downloads, the change will be recorded for learning

**Notifications not showing?**
- Check Chrome notification settings
- Make sure notifications are enabled in extension preferences

## Development

This extension uses:
- Chrome Extension Manifest V3
- Chrome Downloads API
- Chrome Storage API
- Chrome Notifications API

All code is vanilla JavaScript - no frameworks required.

## License

Free to use and modify as needed.



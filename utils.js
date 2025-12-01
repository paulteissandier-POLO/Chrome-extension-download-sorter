// Simple file type category detection
// No smart learning - just straightforward category sorting

const Utils = {
  // File type to category mapping (MIME types)
  fileTypeMapping: {
    // Documents
    'application/pdf': 'Documents',
    'application/msword': 'Documents',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Documents',
    'application/vnd.ms-excel': 'Documents',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Documents',
    'application/vnd.ms-powerpoint': 'Documents',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'Documents',
    'application/vnd.oasis.opendocument.text': 'Documents',
    'application/vnd.oasis.opendocument.spreadsheet': 'Documents',
    'application/vnd.oasis.opendocument.presentation': 'Documents',
    'text/': 'Documents',
    'application/epub+zip': 'Documents',
    'application/x-mobipocket-ebook': 'Documents',
    
    // Images - All image MIME types go to Photos
    'image/': 'Photos', // This covers: jpeg, png, gif, webp, svg, bmp, ico, tiff, heic, etc.
    
    // Videos
    'video/': 'Videos', // This covers: mp4, avi, mov, mkv, webm, flv, wmv, mpeg, etc.
    
    // Audio
    'audio/': 'Music', // This covers: mp3, wav, flac, aac, ogg, m4a, wma, etc.
    
    // Code
    'application/javascript': 'Code',
    'application/json': 'Code',
    'application/xml': 'Code',
    'text/javascript': 'Code',
    'text/x-python': 'Code',
    'text/x-java': 'Code',
    'text/x-c': 'Code',
    'text/x-c++': 'Code',
    'text/x-csharp': 'Code',
    'text/html': 'Code',
    'text/css': 'Code',
    'text/x-shellscript': 'Code',
    'application/x-sh': 'Code',
    'application/x-perl': 'Code',
    'application/x-ruby': 'Code',
    'application/x-php': 'Code',
    
    // Archives
    'application/zip': 'Archives',
    'application/x-rar-compressed': 'Archives',
    'application/x-rar': 'Archives',
    'application/x-tar': 'Archives',
    'application/gzip': 'Archives',
    'application/x-gzip': 'Archives',
    'application/x-7z-compressed': 'Archives',
    'application/x-bzip2': 'Archives',
    'application/x-xz': 'Archives',
    'application/x-iso9660-image': 'Archives',
    'application/x-apple-diskimage': 'Archives'
  },

  // Extract file extension
  getFileExtension(filename) {
    const parts = filename.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  },

  // Get file type category based on extension (fallback if MIME type not available)
  getCategoryFromExtension(ext) {
    const extMap = {
      // Documents
      'pdf': 'Documents',
      'doc': 'Documents',
      'docx': 'Documents',
      'xls': 'Documents',
      'xlsx': 'Documents',
      'xlsm': 'Documents',
      'ppt': 'Documents',
      'pptx': 'Documents',
      'pptm': 'Documents',
      'txt': 'Documents',
      'rtf': 'Documents',
      'odt': 'Documents',
      'ods': 'Documents',
      'odp': 'Documents',
      'pages': 'Documents',
      'numbers': 'Documents',
      'key': 'Documents',
      'csv': 'Documents',
      'md': 'Documents',
      'epub': 'Documents',
      'mobi': 'Documents',
      
      // Images - All image formats go to Photos
      'jpg': 'Photos',
      'jpeg': 'Photos',
      'png': 'Photos',
      'gif': 'Photos',
      'webp': 'Photos',
      'svg': 'Photos',
      'bmp': 'Photos',
      'ico': 'Photos',
      'tiff': 'Photos',
      'tif': 'Photos',
      'heic': 'Photos',
      'heif': 'Photos',
      'raw': 'Photos',
      'cr2': 'Photos',
      'nef': 'Photos',
      'orf': 'Photos',
      'sr2': 'Photos',
      'psd': 'Photos',
      'ai': 'Photos',
      'eps': 'Photos',
      'sketch': 'Photos',
      'fig': 'Photos',
      
      // Videos
      'mp4': 'Videos',
      'avi': 'Videos',
      'mov': 'Videos',
      'mkv': 'Videos',
      'webm': 'Videos',
      'flv': 'Videos',
      'wmv': 'Videos',
      'mpg': 'Videos',
      'mpeg': 'Videos',
      'm4v': 'Videos',
      '3gp': 'Videos',
      '3g2': 'Videos',
      'asf': 'Videos',
      'rm': 'Videos',
      'rmvb': 'Videos',
      'vob': 'Videos',
      'ogv': 'Videos',
      'divx': 'Videos',
      'xvid': 'Videos',
      
      // Audio
      'mp3': 'Music',
      'wav': 'Music',
      'flac': 'Music',
      'aac': 'Music',
      'ogg': 'Music',
      'm4a': 'Music',
      'wma': 'Music',
      'opus': 'Music',
      'amr': 'Music',
      'aiff': 'Music',
      'au': 'Music',
      'ra': 'Music',
      'mid': 'Music',
      'midi': 'Music',
      
      // Code
      'js': 'Code',
      'ts': 'Code',
      'jsx': 'Code',
      'tsx': 'Code',
      'py': 'Code',
      'java': 'Code',
      'cpp': 'Code',
      'c': 'Code',
      'h': 'Code',
      'hpp': 'Code',
      'html': 'Code',
      'htm': 'Code',
      'css': 'Code',
      'scss': 'Code',
      'sass': 'Code',
      'json': 'Code',
      'xml': 'Code',
      'php': 'Code',
      'rb': 'Code',
      'go': 'Code',
      'rs': 'Code',
      'swift': 'Code',
      'kt': 'Code',
      'dart': 'Code',
      'r': 'Code',
      'sql': 'Code',
      'sh': 'Code',
      'bash': 'Code',
      'zsh': 'Code',
      'ps1': 'Code',
      'bat': 'Code',
      'yaml': 'Code',
      'yml': 'Code',
      'toml': 'Code',
      'ini': 'Code',
      'conf': 'Code',
      'config': 'Code',
      
      // Archives
      'zip': 'Archives',
      'rar': 'Archives',
      'tar': 'Archives',
      'gz': 'Archives',
      '7z': 'Archives',
      'bz2': 'Archives',
      'xz': 'Archives',
      'lz': 'Archives',
      'lzma': 'Archives',
      'cab': 'Archives',
      'iso': 'Archives',
      'dmg': 'Archives',
      'pkg': 'Archives',
      'deb': 'Archives',
      'rpm': 'Archives'
    };
    
    return extMap[ext] || 'Documents'; // Default to Documents
  },

  // Get file type category (simple - just based on MIME type or extension)
  getFileTypeCategory(mimeType, filename) {
    // Try MIME type first
    if (mimeType) {
      for (const [pattern, category] of Object.entries(this.fileTypeMapping)) {
        if (mimeType.startsWith(pattern)) {
          return category;
        }
      }
    }
    
    // Fallback to extension
    const ext = this.getFileExtension(filename);
    return this.getCategoryFromExtension(ext);
  }
};

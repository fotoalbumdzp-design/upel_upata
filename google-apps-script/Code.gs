/**
 * FotoAlbumDzp — Puente gratuito de Google Drive (SIN Google Cloud Console ni API Key)
 *
 * Cómo instalarlo o actualizarlo:
 *  1. Abre https://script.google.com/ (o tu "Proyecto sin título" dentro de UPEL UPATA 2026).
 *  2. Borra el código anterior y pega TODO el contenido de este archivo.
 *  3. Para actualizar una implementación ya existente:
 *     Implementar → Gestionar implementaciones → lápiz (Editar) → Versión: "Nueva versión" → Implementar.
 *     (Asegúrate de que "Quién tiene acceso" siga en "Cualquier usuario".)
 */

var IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif|gif|tiff?|bmp|cr2|nef|arw|dng)$/i;

function doGet(e) {
  var params = (e && e.parameter) || {};
  var action = params.action || 'folders';
  var folderId = (params.folderId || '').trim();

  if (!folderId) {
    return jsonResponse({ error: 'Falta el parámetro folderId.' });
  }

  try {
    if (action === 'photos') {
      return jsonResponse(listPhotosInFolder(folderId));
    }
    if (action === 'debug') {
      return jsonResponse(debugFolderContents(folderId));
    }
    return jsonResponse(listSubfolders(folderId));
  } catch (err) {
    return jsonResponse({
      error: (err && err.message) ? String(err.message) : 'Error al leer la carpeta de Google Drive.'
    });
  }
}

function resolveImageFile(rawFile) {
  if (!rawFile || rawFile.isTrashed()) return null;

  var mime = rawFile.getMimeType() || '';

  // Soporta accesos directos (shortcuts) creados en Drive
  if (mime === 'application/vnd.google-apps.shortcut') {
    try {
      var targetId = rawFile.getTargetId();
      if (!targetId) return null;
      var targetFile = DriveApp.getFileById(targetId);
      if (!targetFile || targetFile.isTrashed()) return null;
      var targetMime = targetFile.getMimeType() || '';
      if (targetMime.indexOf('image/') === 0 || IMAGE_EXTENSIONS.test(targetFile.getName())) {
        return targetFile;
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  if (mime.indexOf('image/') === 0 || IMAGE_EXTENSIONS.test(rawFile.getName())) {
    return rawFile;
  }

  return null;
}

function buildDirectDownloadUrl(fileId) {
  return 'https://drive.usercontent.google.com/download?id=' + encodeURIComponent(fileId) + '&export=download&confirm=t';
}

function listSubfolders(parentFolderId) {
  var parentFolder = DriveApp.getFolderById(parentFolderId);
  var subfoldersIter = parentFolder.getFolders();
  var folders = [];

  while (subfoldersIter.hasNext()) {
    var folder = subfoldersIter.next();
    if (folder.isTrashed()) continue;

    var stats = getFolderImageStats(folder);
    folders.push({
      id: folder.getId(),
      name: folder.getName(),
      photoCount: stats.count,
      coverUrl: stats.coverUrl,
      fallbackCoverUrl: stats.fallbackCoverUrl,
      createdTime: folder.getDateCreated().toISOString()
    });
  }

  folders.sort(function (a, b) {
    return naturalCompare(a.name, b.name);
  });

  var rootStats = getFolderImageStats(parentFolder);

  if (folders.length > 0 && rootStats.count > 0) {
    folders.unshift({
      id: parentFolderId,
      name: 'Fotos Principales',
      description: 'Imágenes ubicadas en la carpeta principal',
      photoCount: rootStats.count,
      coverUrl: rootStats.coverUrl,
      fallbackCoverUrl: rootStats.fallbackCoverUrl,
      isRootPhotos: true
    });
  }

  return {
    parentFolderName: parentFolder.getName(),
    rootPhotoCount: rootStats.count,
    folders: folders
  };
}

function getFolderImageStats(folder) {
  var filesIter = folder.getFiles();
  var count = 0;
  var firstId = null;
  var firstName = null;

  while (filesIter.hasNext()) {
    var file = resolveImageFile(filesIter.next());
    if (!file) continue;

    count += 1;
    var name = file.getName();
    if (!firstId || naturalCompare(name, firstName) < 0) {
      firstId = file.getId();
      firstName = name;
    }
  }

  var cover = firstId
    ? 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(firstId) + '&sz=w800'
    : undefined;

  return {
    count: count,
    coverUrl: cover,
    fallbackCoverUrl: cover
  };
}

function listPhotosInFolder(folderId) {
  var folder = DriveApp.getFolderById(folderId);
  var folderName = folder.getName();
  var filesIter = folder.getFiles();
  var photos = [];

  while (filesIter.hasNext()) {
    var file = resolveImageFile(filesIter.next());
    if (!file) continue;

    var fileId = file.getId();
    var fileName = file.getName();
    var code = fileName.replace(/\.[^/.]+$/, '').trim() || fileName;
    var sizeBytes = file.getSize();

    photos.push({
      id: fileId,
      code: code,
      fileName: fileName,
      mimeType: file.getMimeType() || 'image/jpeg',
      sizeBytes: sizeBytes,
      thumbnailUrl: 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w800',
      fallbackThumbnailUrl: 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w800',
      previewUrl: 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w1600',
      originalUrl: buildDirectDownloadUrl(fileId),
      createdTime: file.getDateCreated().toISOString(),
      folderId: folderId,
      folderName: folderName
    });
  }

  photos.sort(function (a, b) {
    return naturalCompare(a.code, b.code);
  });

  return {
    folderName: folderName,
    photos: photos
  };
}

function debugFolderContents(folderId) {
  var folder = DriveApp.getFolderById(folderId);
  var filesIter = folder.getFiles();
  var foldersIter = folder.getFolders();
  var files = [];
  var folders = [];

  while (filesIter.hasNext() && files.length < 30) {
    var f = filesIter.next();
    files.push({
      id: f.getId(),
      name: f.getName(),
      mimeType: f.getMimeType(),
      trashed: f.isTrashed()
    });
  }

  while (foldersIter.hasNext() && folders.length < 30) {
    var d = foldersIter.next();
    folders.push({
      id: d.getId(),
      name: d.getName(),
      trashed: d.isTrashed()
    });
  }

  return {
    folderName: folder.getName(),
    subfoldersCount: folders.length,
    subfolders: folders,
    filesSampleCount: files.length,
    filesSample: files
  };
}

function naturalCompare(a, b) {
  return String(a || '').localeCompare(String(b || ''), 'es', { numeric: true, sensitivity: 'base' });
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

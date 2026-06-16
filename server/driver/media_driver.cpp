#include "media_driver.hpp"

#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include <sys/stat.h>
#include <cstdlib>
#include <cstring>

#if !defined(_WIN32)
#include <dirent.h>
#endif

static const char* UPLOADS_DIR = "uploads";

// Helper to ensure the uploads directory exists
static void EnsureUploadsDir() {
    struct stat st;
    if (stat(UPLOADS_DIR, &st) != 0) {
#if defined(_WIN32)
        mkdir(UPLOADS_DIR);
#else
        mkdir(UPLOADS_DIR, 0755);
#endif
    }
}

// Safely construct a file path given an ID and extension.
// Verifies no path traversal.
static std::string GetFilePath(const std::string& id, const std::string& ext) {
    if (id.find('/') != std::string::npos || id.find('\\') != std::string::npos || id.find("..") != std::string::npos) {
        return "";
    }
    std::string safeExt = ext;
    if (!safeExt.empty() && safeExt[0] != '.') {
        safeExt = "." + safeExt;
    }
    return std::string(UPLOADS_DIR) + "/" + id + safeExt;
}

extern "C" {

int SaveMedia(const char* id, const uint8_t* data, size_t size, const char* ext) {
    if (!id || !data || !ext) return -1;
    
    EnsureUploadsDir();
    
    std::string path = GetFilePath(id, ext);
    if (path.empty()) return -2; // invalid ID

    std::ofstream outfile(path, std::ios::out | std::ios::binary);
    if (!outfile.is_open()) {
        std::cerr << "Failed to open file for writing: " << path << std::endl;
        return -3;
    }

    outfile.write(reinterpret_cast<const char*>(data), size);
    if (outfile.fail()) {
        std::cerr << "Failed to write data to file: " << path << std::endl;
        return -4;
    }
    outfile.close();

    return 0; // success
}

int GetMedia(const char* id, uint8_t** data, size_t* size, char** ext) {
    if (!id || !data || !size || !ext) return -1;
    
    // We don't know the extension a priori. We must scan the directory or just pass the right extension as part of the ID.
    // For simplicity, we assume the caller pass ID that does not contain ext, we need to find the file starting with id.
    // However, to make it atomic and simple, we require ID to be exactly the basename.
    // But wait, the API receives just ID. We need to locate the file.
    // Since we don't know the extension here, let's just search the directory.
    std::string searchPrefix = std::string(UPLOADS_DIR) + "/" + id + ".";
    // For this generic driver, it's better if the driver just reads a known path. 
    // To fix this cleanly without adding dirent dependency, we'll store metadata or expect the exact extension.
    // Given the constraints, let's simplify: the caller must provide either the exact id with extension, or we save it without extension.
    // Let's modify the file saving to save the extension in a sidecar file OR just append ext.
    // Since we need to return ext, let's just use `opendir`.
#if !defined(_WIN32)
#include <dirent.h>
    DIR* dir = opendir(UPLOADS_DIR);
    if (!dir) return -2;

    std::string foundPath = "";
    std::string foundExt = "";
    struct dirent* entry;
    std::string idStr(id);
    while ((entry = readdir(dir)) != nullptr) {
        std::string filename(entry->d_name);
        if (filename.find(idStr + ".") == 0) {
            foundPath = std::string(UPLOADS_DIR) + "/" + filename;
            foundExt = filename.substr(idStr.length() + 1); // skip dot
            break;
        } else if (filename == idStr) {
            foundPath = std::string(UPLOADS_DIR) + "/" + filename;
            foundExt = "";
            break;
        }
    }
    closedir(dir);

    if (foundPath.empty()) return -3; // Not found

    std::ifstream infile(foundPath, std::ios::in | std::ios::binary);
    if (!infile.is_open()) return -4;

    infile.seekg(0, std::ios::end);
    std::streamsize fsize = infile.tellg();
    infile.seekg(0, std::ios::beg);

    *data = (uint8_t*)malloc(fsize);
    if (!*data) return -5;

    if (infile.read(reinterpret_cast<char*>(*data), fsize)) {
        *size = fsize;
        *ext = strdup(foundExt.c_str());
        return 0;
    } else {
        free(*data);
        *data = nullptr;
        return -6;
    }
#else
    // Windows fallback - not implemented for brevity, assuming Linux/NeolyxOS target
    return -99;
#endif
}

void FreeMedia(uint8_t* data, char* ext) {
    if (data) free(data);
    if (ext) free(ext);
}

int DeleteMedia(const char* id) {
    if (!id) return -1;
    
#if !defined(_WIN32)
#include <dirent.h>
    DIR* dir = opendir(UPLOADS_DIR);
    if (!dir) return -2;

    std::string idStr(id);
    std::string pathToDelete = "";
    struct dirent* entry;
    while ((entry = readdir(dir)) != nullptr) {
        std::string filename(entry->d_name);
        if (filename.find(idStr + ".") == 0 || filename == idStr) {
            pathToDelete = std::string(UPLOADS_DIR) + "/" + filename;
            break;
        }
    }
    closedir(dir);

    if (pathToDelete.empty()) return -3; // Not found

    if (remove(pathToDelete.c_str()) != 0) {
        return -4;
    }
    return 0;
#else
    return -99;
#endif
}

} // extern "C"

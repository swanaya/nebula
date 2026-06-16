#ifndef NEBULA_DRIVER_MEDIA_HPP
#define NEBULA_DRIVER_MEDIA_HPP

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

// Saves media to the filesystem
// Returns 0 on success, non-zero on error.
int SaveMedia(const char* id, const uint8_t* data, size_t size, const char* ext);

// Retrieves media from the filesystem.
// On success, allocates *data and *ext. The caller must free them using FreeMedia.
// Returns 0 on success, non-zero on error.
int GetMedia(const char* id, uint8_t** data, size_t* size, char** ext);

// Frees memory allocated by GetMedia.
void FreeMedia(uint8_t* data, char* ext);

// Deletes media from the filesystem.
// Returns 0 on success, non-zero on error.
int DeleteMedia(const char* id);

#ifdef __cplusplus
}
#endif

#endif // NEBULA_DRIVER_MEDIA_HPP

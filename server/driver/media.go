package driver

/*
#cgo LDFLAGS: -L${SRCDIR} -lmedia_driver -lstdc++
#include "media_driver.hpp"
#include <stdlib.h>
*/
import "C"
import (
	"errors"
	"unsafe"
)

// SaveMedia saves the media data using the C++ driver.
func SaveMedia(id string, data []byte, ext string) error {
	cId := C.CString(id)
	defer C.free(unsafe.Pointer(cId))
	
	cExt := C.CString(ext)
	defer C.free(unsafe.Pointer(cExt))
	
	cData := (*C.uint8_t)(unsafe.Pointer(&data[0]))
	cSize := C.size_t(len(data))
	
	res := C.SaveMedia(cId, cData, cSize, cExt)
	if res != 0 {
		return errors.New("failed to save media")
	}
	return nil
}

// GetMedia retrieves the media data using the C++ driver.
func GetMedia(id string) ([]byte, string, error) {
	cId := C.CString(id)
	defer C.free(unsafe.Pointer(cId))
	
	var cData *C.uint8_t
	var cSize C.size_t
	var cExt *C.char
	
	res := C.GetMedia(cId, &cData, &cSize, &cExt)
	if res != 0 {
		return nil, "", errors.New("failed to get media or media not found")
	}
	
	// Create Go slice from C array
	data := C.GoBytes(unsafe.Pointer(cData), C.int(cSize))
	ext := C.GoString(cExt)
	
	// Free C memory allocated by GetMedia
	C.FreeMedia(cData, cExt)
	
	return data, ext, nil
}

// DeleteMedia deletes the media data using the C++ driver.
func DeleteMedia(id string) error {
	cId := C.CString(id)
	defer C.free(unsafe.Pointer(cId))
	
	res := C.DeleteMedia(cId)
	if res != 0 {
		return errors.New("failed to delete media")
	}
	return nil
}

package driver

import (
	"bytes"
	"os"
	"testing"
)

func TestMediaDriver(t *testing.T) {
	id := "test_media_123"
	ext := "txt"
	data := []byte("hello world, media driver test")

	// Test SaveMedia
	err := SaveMedia(id, data, ext)
	if err != nil {
		t.Fatalf("SaveMedia failed: %v", err)
	}

	// Verify file exists
	if _, err := os.Stat("uploads/" + id + "." + ext); os.IsNotExist(err) {
		t.Fatalf("File was not created in uploads directory")
	}

	// Test GetMedia
	retData, retExt, err := GetMedia(id)
	if err != nil {
		t.Fatalf("GetMedia failed: %v", err)
	}
	if retExt != ext {
		t.Errorf("Expected extension %s, got %s", ext, retExt)
	}
	if !bytes.Equal(retData, data) {
		t.Errorf("Expected data %s, got %s", string(data), string(retData))
	}

	// Test DeleteMedia
	err = DeleteMedia(id)
	if err != nil {
		t.Fatalf("DeleteMedia failed: %v", err)
	}

	// Verify file deleted
	if _, err := os.Stat("uploads/" + id + "." + ext); err == nil {
		t.Fatalf("File was not deleted from uploads directory")
	}
}

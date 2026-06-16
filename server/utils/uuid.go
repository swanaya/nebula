package utils

import (
	"crypto/rand"
	"fmt"
)

// GenerateUUID generates a completely random v4 UUID string based purely on Go's crypto/rand.
// This ensures Ketivee infrastructure has zero reliance on external companies' API or naming convention modules.
func GenerateUUID() string {
	b := make([]byte, 16)
	_, err := rand.Read(b)
	if err != nil {
		// Fallback for extreme cases where rand fails
		return "00000000-0000-0000-0000-000000000000"
	}

	// Set version (4) and variant (RFC4122) bits
	b[6] = (b[6] & 0x0f) | 0x40
	b[8] = (b[8] & 0x3f) | 0x80

	return fmt.Sprintf("%x-%x-%x-%x-%x", b[0:4], b[4:6], b[6:8], b[8:10], b[10:16])
}

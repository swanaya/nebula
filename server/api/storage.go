package api

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/gocql/gocql"
	"github.com/swana/nebula-server/db"
)

const DefaultStorageLimit int64 = 10 * 1024 * 1024 * 1024 // 10GB

type StorageQuota struct {
	UserID           string    `json:"-"`
	TotalStorage     int64     `json:"total"`
	UsedStorage      int64     `json:"used"`
	AvailableStorage int64     `json:"available"`
	TotalFormatted   string    `json:"totalFormatted"`
	UsedFormatted    string    `json:"usedFormatted"`
	AvailableFormatted string  `json:"availableFormatted"`
	PercentageUsed   float64   `json:"percentageUsed"`
	LastUpdated      time.Time `json:"lastUpdated"`
}

type StorageResponse struct {
	Quota StorageQuota `json:"quota"`
}

type ErrorResponse struct {
	Error string `json:"error"`
}

func formatFileSize(bytes int64) string {
	if bytes == 0 {
		return "0 B"
	}
	const unit = 1024
	if bytes < unit {
		return fmt.Sprintf("%d B", bytes)
	}
	div, exp := int64(unit), 0
	for n := bytes / unit; n >= unit; n /= unit {
		div *= unit
		exp++
	}
	return fmt.Sprintf("%.2f %cB", float64(bytes)/float64(div), "KMGTPE"[exp])
}

// GetStorage handles GET /api/storage?userId=...
func GetStorage(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userId := r.URL.Query().Get("userId")
	if userId == "" {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(ErrorResponse{Error: "Missing userId parameter"})
		return
	}

	session := db.GetSession()
	if session == nil {
		log.Println("Database session is not initialized")
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(ErrorResponse{Error: "Database connection failed"})
		return
	}

	var totalStorage, usedStorage int64
	var lastUpdated time.Time

	err := session.Query(`SELECT total_storage, used_storage, last_updated FROM storage_quotas WHERE user_id = ?`, userId).Scan(&totalStorage, &usedStorage, &lastUpdated)

	if err == gocql.ErrNotFound {
		// Create new quota entry for user
		totalStorage = DefaultStorageLimit
		usedStorage = 0
		lastUpdated = time.Now()

		insertQuery := `INSERT INTO storage_quotas (user_id, total_storage, used_storage, last_updated) VALUES (?, ?, ?, ?)`
		if insertErr := session.Query(insertQuery, userId, totalStorage, usedStorage, lastUpdated).Exec(); insertErr != nil {
			log.Printf("Failed to insert default quota for %s: %v\n", userId, insertErr)
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusInternalServerError)
			json.NewEncoder(w).Encode(ErrorResponse{Error: "Failed to initialize storage quota"})
			return
		}
	} else if err != nil {
		log.Printf("Error querying storage quota for %s: %v\n", userId, err)
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(ErrorResponse{Error: "Failed to fetch storage info"})
		return
	}

	availableStorage := totalStorage - usedStorage
	if availableStorage < 0 {
		availableStorage = 0
	}

	var percentage float64 = 0
	if totalStorage > 0 {
		percentage = (float64(usedStorage) / float64(totalStorage)) * 100
		// Format to 1 decimal place matching frontend standard if used
	}

	resp := StorageResponse{
		Quota: StorageQuota{
			UserID:             userId,
			TotalStorage:       totalStorage,
			UsedStorage:        usedStorage,
			AvailableStorage:   availableStorage,
			TotalFormatted:     formatFileSize(totalStorage),
			UsedFormatted:      formatFileSize(usedStorage),
			AvailableFormatted: formatFileSize(availableStorage),
			PercentageUsed:     float64(int(percentage*10)) / 10, // Round to 1 decimal
			LastUpdated:        lastUpdated,
		},
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}

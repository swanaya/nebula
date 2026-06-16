package main

import (
	"log"
	"net/http"

	"github.com/swana/nebula-server/api"
	"github.com/swana/nebula-server/db"
)

func main() {
	if err := db.InitDB(); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer db.CloseDB()

	http.HandleFunc("/api/media", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodPost:
			api.UploadMedia(w, r)
		case http.MethodGet:
			api.GetMedia(w, r)
		case http.MethodDelete:
			api.DeleteMedia(w, r)
		default:
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		}
	})

	http.HandleFunc("/api/storage", api.GetStorage)

	log.Println("Starting Nebula Backend Server on :26009...")
	if err := http.ListenAndServe(":26009", nil); err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}

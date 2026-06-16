package db

import (
	"log"
	"os"
	"strings"
	"time"

	"github.com/gocql/gocql"
)

var session *gocql.Session

// InitDB initializes the ScyllaDB cluster connection
func InitDB() error {
	hostsEnv := os.Getenv("SCYLLADB_HOSTS")
	if hostsEnv == "" {
		hostsEnv = "localhost:9042"
	}
	hosts := strings.Split(hostsEnv, ",")

	keyspace := os.Getenv("SCYLLADB_KEYSPACE")
	if keyspace == "" {
		keyspace = "ketivee_drive"
	}

	cluster := gocql.NewCluster(hosts...)
	cluster.Keyspace = keyspace

	localDC := os.Getenv("SCYLLADB_LOCAL_DC")
	if localDC != "" {
		cluster.PoolConfig.HostSelectionPolicy = gocql.DCAwareRoundRobinPolicy(localDC)
	}

	user := os.Getenv("SCYLLADB_USER")
	password := os.Getenv("SCYLLADB_PASSWORD")
	if user != "" && password != "" {
		cluster.Authenticator = gocql.PasswordAuthenticator{
			Username: user,
			Password: password,
		}
	}

	cluster.Timeout = 5 * time.Second

	var err error
	session, err = cluster.CreateSession()
	if err != nil {
		return err
	}

	log.Println("Connected to ScyllaDB (Keyspace:", keyspace, ")")
	return nil
}

// GetSession returns the active database session
func GetSession() *gocql.Session {
	return session
}

// CloseDB gracefully shuts down the database session
func CloseDB() {
	if session != nil {
		session.Close()
		log.Println("Disconnected from ScyllaDB")
	}
}

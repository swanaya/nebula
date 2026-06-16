CXX ?= g++
CXXFLAGS = -std=c++17 -Wall -Wextra -fPIC -O3
LDFLAGS = -shared

all: server

# Build the C++ shared library
driver/libmedia_driver.so: driver/media_driver.cpp driver/media_driver.hpp
	$(CXX) $(CXXFLAGS) -o $@ $< $(LDFLAGS)

# Build the Go server, depending on the C++ driver
server: driver/libmedia_driver.so
	GOWORK=off go build -o server .

clean:
	rm -f driver/libmedia_driver.so server

test: driver/libmedia_driver.so
	GOWORK=off go test ./... -v

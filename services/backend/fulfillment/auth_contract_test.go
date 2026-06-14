package fulfillment

import (
	"os"
	"strings"
	"testing"
)

func TestFulfillmentEndpointsDeclareEncoreAuth(t *testing.T) {
	source := readServiceSource(t)
	for _, line := range strings.Split(source, "\n") {
		if strings.HasPrefix(line, "//encore:api ") && !strings.Contains(line, " auth ") {
			t.Fatalf("fulfillment endpoint must declare Encore auth: %s", line)
		}
	}
}

func readServiceSource(t *testing.T) string {
	t.Helper()
	data, err := os.ReadFile("service.go")
	if err != nil {
		t.Fatalf("read service.go: %v", err)
	}
	return string(data)
}

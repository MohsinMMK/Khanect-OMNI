package auth

import (
	"bufio"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"
)

// Encore silently ignores two easy mistakes, both of which have left
// endpoints unprotected or unregistered in this codebase:
//
//   - `//encore:middleware` without `target=` applies to no endpoint at all.
//   - `// encore:api` (with a space) is an ordinary comment, so the endpoint
//     does not exist.
//
// This test scans every Go source file of the backend for both.
var (
	middlewareDirective = regexp.MustCompile(`^//encore:middleware\b`)
	spacedDirective     = regexp.MustCompile(`^//\s+encore:(api|middleware|authhandler|service)\b`)
)

func TestEncoreDirectivesAreEffective(t *testing.T) {
	root := filepath.Join("..")
	var problems []string

	err := filepath.WalkDir(root, func(path string, d os.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.IsDir() {
			name := d.Name()
			if name == ".encore" || name == "node_modules" || strings.HasPrefix(name, ".") && path != root {
				return filepath.SkipDir
			}
			return nil
		}
		if !strings.HasSuffix(path, ".go") || strings.HasSuffix(path, "_test.go") {
			return nil
		}

		f, err := os.Open(path)
		if err != nil {
			return err
		}
		defer f.Close()

		scanner := bufio.NewScanner(f)
		for line := 1; scanner.Scan(); line++ {
			text := strings.TrimRight(scanner.Text(), "\r")
			switch {
			case middlewareDirective.MatchString(text) && !strings.Contains(text, "target="):
				problems = append(problems, path+":"+itoa(line)+": middleware without target= (applies to nothing)")
			case spacedDirective.MatchString(text):
				problems = append(problems, path+":"+itoa(line)+": directive written as `// encore:` is ignored by Encore")
			}
		}
		return scanner.Err()
	})
	if err != nil {
		t.Fatalf("scan sources: %v", err)
	}
	if len(problems) > 0 {
		t.Fatalf("ineffective Encore directives:\n%s", strings.Join(problems, "\n"))
	}
}

func itoa(n int) string {
	var b [20]byte
	i := len(b)
	for {
		i--
		b[i] = byte('0' + n%10)
		n /= 10
		if n == 0 {
			return string(b[i:])
		}
	}
}

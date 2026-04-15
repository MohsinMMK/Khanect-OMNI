package auth

import (
	"testing"
)

func TestJWKToECDSAPublicKey(t *testing.T) {
	// P-256 test vector from RFC 7515 / JOSE spec
	jwk := &JWK{
		Kty: "EC",
		Crv: "P-256",
		X:   "vdgqcW7HALeCHe2TcLBbh6c0LA3ySF9kzgspq3U63hI",
		Y:   "F_KQg62xVDag0HQa3s3LI8Rr6L8v3AHPtLfTzFtAw3g",
		Kid: "test-key",
	}

	key, err := jwkToECDSAPublicKey(jwk)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	if key == nil {
		t.Fatal("expected non-nil key")
	}

	if key.Curve.Params().Name != "P-256" {
		t.Fatalf("expected P-256 curve, got %s", key.Curve.Params().Name)
	}
}

func TestJWKToECDSAPublicKey_UnsupportedCurve(t *testing.T) {
	jwk := &JWK{
		Kty: "EC",
		Crv: "P-128",
		X:   "vdgqcW7HALeCHe2TcLBbh6c0LA3ySF9kzgspq3U63hI",
		Y:   "F_KQg62xVDag0HQa3s3LI8Rr6L8v3AHPtLfTzFtAw3g",
	}

	_, err := jwkToECDSAPublicKey(jwk)
	if err == nil {
		t.Fatal("expected error for unsupported curve")
	}
}

func TestJWKToECDSAPublicKey_WrongKeyType(t *testing.T) {
	jwk := &JWK{
		Kty: "RSA",
		Crv: "P-256",
	}

	_, err := jwkToECDSAPublicKey(jwk)
	if err == nil {
		t.Fatal("expected error for wrong key type")
	}
}

// Package abdm provides security utilities for ABDM integration.
package abdm

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/ecdh"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/hmac"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"crypto/x509"
	"encoding/base64"
	"encoding/pem"
	"errors"
	"fmt"
	"io"
	"math/big"
	"net/http"
	"net/url"
	"strings"
	"time"

	"golang.org/x/crypto/hkdf"
)

// SecurityManager handles ABDM security operations.
type SecurityManager struct {
	clientSecret       string
	callbackPublicKey  *ecdsa.PublicKey
	enableVerification bool
}

// NewSecurityManager creates a new security manager.
func NewSecurityManager(clientSecret string, enableVerification bool) *SecurityManager {
	return &SecurityManager{
		clientSecret:       clientSecret,
		enableVerification: enableVerification,
	}
}

// SetCallbackPublicKey sets the ECDSA public key for callback verification.
func (sm *SecurityManager) SetCallbackPublicKey(publicKeyPEM string) error {
	if publicKeyPEM == "" {
		return nil
	}

	block, _ := pem.Decode([]byte(publicKeyPEM))
	if block == nil {
		return fmt.Errorf("failed to decode PEM block")
	}

	pub, err := x509.ParsePKIXPublicKey(block.Bytes)
	if err != nil {
		return fmt.Errorf("failed to parse public key: %w", err)
	}

	ecdsaPub, ok := pub.(*ecdsa.PublicKey)
	if !ok {
		return fmt.Errorf("public key is not ECDSA")
	}

	sm.callbackPublicKey = ecdsaPub
	return nil
}

// VerifyCallbackSignature verifies the signature of an ABDM callback.
func (sm *SecurityManager) VerifyCallbackSignature(r *http.Request, body []byte, signature string) error {
	if !sm.enableVerification {
		return nil
	}

	if signature == "" {
		return fmt.Errorf("missing signature header")
	}

	if sm.callbackPublicKey != nil {
		return sm.verifyECDSASignature(body, signature)
	}

	// Without the ABDM public key the only remaining verifier is the shared
	// HMAC secret. An empty secret would make HMAC(key="") signatures that
	// anyone can forge, so fail closed instead.
	if sm.clientSecret == "" {
		return errNoCallbackVerificationKey
	}
	return sm.verifyHMACSignature(body, signature)
}

// errNoCallbackVerificationKey is returned when verification is enabled but
// neither a valid ABDM callback public key nor a non-empty client secret is set.
var errNoCallbackVerificationKey = errors.New("no callback verification key configured")

// HasVerificationKey reports whether callbacks can be verified at all.
func (sm *SecurityManager) HasVerificationKey() bool {
	return sm.callbackPublicKey != nil || sm.clientSecret != ""
}

// verifyHMACSignature verifies HMAC signature (for development/testing).
func (sm *SecurityManager) verifyHMACSignature(body []byte, signature string) error {
	expectedSig := sm.signWithHMAC(body)

	decodedSig, err := base64.StdEncoding.DecodeString(signature)
	if err != nil {
		return fmt.Errorf("invalid signature encoding: %w", err)
	}

	if !hmac.Equal([]byte(expectedSig), decodedSig) {
		return fmt.Errorf("signature mismatch")
	}

	return nil
}

// verifyECDSASignature verifies ECDSA signature.
func (sm *SecurityManager) verifyECDSASignature(body []byte, signature string) error {
	// Decode base64 signature
	sigBytes, err := base64.StdEncoding.DecodeString(signature)
	if err != nil {
		return fmt.Errorf("failed to decode signature: %w", err)
	}

	// Parse signature components (R, S)
	curveOrderLen := (sm.callbackPublicKey.Curve.Params().BitSize + 7) / 8
	if len(sigBytes) != 2*curveOrderLen {
		return fmt.Errorf("invalid signature length")
	}

	r := new(big.Int).SetBytes(sigBytes[:curveOrderLen])
	s := new(big.Int).SetBytes(sigBytes[curveOrderLen:])

	// Hash the body
	hash := sha256.Sum256(body)

	// Verify signature
	if !ecdsa.Verify(sm.callbackPublicKey, hash[:], r, s) {
		return fmt.Errorf("signature verification failed")
	}

	return nil
}

// SignRequest signs a request body with HMAC.
func (sm *SecurityManager) SignRequest(body []byte) string {
	return sm.signWithHMAC(body)
}

// signWithHMAC creates HMAC-SHA256 signature.
func (sm *SecurityManager) signWithHMAC(data []byte) string {
	h := hmac.New(sha256.New, []byte(sm.clientSecret))
	h.Write(data)
	return base64.StdEncoding.EncodeToString(h.Sum(nil))
}

// GenerateKeyPair generates an ECDSA key pair for encryption.
func GenerateKeyPair() (*ecdsa.PrivateKey, *ecdsa.PublicKey, error) {
	privateKey, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		return nil, nil, fmt.Errorf("failed to generate key pair: %w", err)
	}
	return privateKey, &privateKey.PublicKey, nil
}

// ExportPublicKeyToPEM exports a public key to PEM format.
func ExportPublicKeyToPEM(pubKey *ecdsa.PublicKey) (string, error) {
	pubKeyBytes, err := x509.MarshalPKIXPublicKey(pubKey)
	if err != nil {
		return "", fmt.Errorf("failed to marshal public key: %w", err)
	}

	pemBlock := &pem.Block{
		Type:  "PUBLIC KEY",
		Bytes: pubKeyBytes,
	}

	return string(pem.EncodeToMemory(pemBlock)), nil
}

// EncryptWithPublicKey encrypts data using RSA-OAEP (for key exchange).
func EncryptWithPublicKey(data []byte, pubKey *rsa.PublicKey) ([]byte, error) {
	encrypted, err := rsa.EncryptOAEP(
		sha256.New(),
		rand.Reader,
		pubKey,
		data,
		nil,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to encrypt: %w", err)
	}
	return encrypted, nil
}

// DecryptWithPrivateKey decrypts data using RSA-OAEP.
func DecryptWithPrivateKey(encrypted []byte, privKey *rsa.PrivateKey) ([]byte, error) {
	decrypted, err := rsa.DecryptOAEP(
		sha256.New(),
		rand.Reader,
		privKey,
		encrypted,
		nil,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to decrypt: %w", err)
	}
	return decrypted, nil
}

// DeriveSharedSecret derives a shared secret using ECDH.
func DeriveSharedSecret(privateKey *ecdsa.PrivateKey, publicKey *ecdsa.PublicKey) ([]byte, error) {
	// For P-256, we can use the X coordinate of the shared point
	curve := privateKey.Curve
	x, _ := curve.ScalarMult(publicKey.X, publicKey.Y, privateKey.D.Bytes())

	if x == nil {
		return nil, fmt.Errorf("failed to derive shared secret")
	}

	// Use SHA-256 to derive a fixed-length key
	hash := sha256.Sum256(x.Bytes())
	return hash[:], nil
}

type EncryptedPayload struct {
	Ciphertext []byte
	Nonce      []byte
}

func GenerateX25519KeyPair(reader io.Reader) ([]byte, []byte, error) {
	curve := ecdh.X25519()
	privateKey, err := curve.GenerateKey(reader)
	if err != nil {
		return nil, nil, fmt.Errorf("failed to generate X25519 key pair: %w", err)
	}
	return privateKey.Bytes(), privateKey.PublicKey().Bytes(), nil
}

func DeriveX25519SharedSecret(privateKeyBytes, remotePublicKeyBytes []byte) ([]byte, error) {
	curve := ecdh.X25519()
	privateKey, err := curve.NewPrivateKey(privateKeyBytes)
	if err != nil {
		return nil, fmt.Errorf("failed to parse X25519 private key: %w", err)
	}
	remotePublicKey, err := curve.NewPublicKey(remotePublicKeyBytes)
	if err != nil {
		return nil, fmt.Errorf("failed to parse X25519 public key: %w", err)
	}
	sharedSecret, err := privateKey.ECDH(remotePublicKey)
	if err != nil {
		return nil, fmt.Errorf("failed to derive X25519 shared secret: %w", err)
	}
	return sharedSecret, nil
}

func DeriveABDMSessionKey(sharedSecret []byte, requesterNonce, responderNonce string) ([]byte, error) {
	salt := []byte(requesterNonce + ":" + responderNonce)
	reader := hkdf.New(sha256.New, sharedSecret, salt, []byte("abdm-hip-data-transfer"))
	sessionKey := make([]byte, 32)
	if _, err := io.ReadFull(reader, sessionKey); err != nil {
		return nil, fmt.Errorf("failed to derive session key: %w", err)
	}
	return sessionKey, nil
}

func EncryptPayloadAESGCM(key, plaintext []byte, reader io.Reader) ([]byte, []byte, error) {
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, nil, fmt.Errorf("failed to create cipher: %w", err)
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, nil, fmt.Errorf("failed to create GCM: %w", err)
	}
	nonce := make([]byte, gcm.NonceSize())
	if _, err := io.ReadFull(reader, nonce); err != nil {
		return nil, nil, fmt.Errorf("failed to generate nonce: %w", err)
	}
	return gcm.Seal(nil, nonce, plaintext, nil), nonce, nil
}

func DecryptPayloadAESGCM(key, nonce, ciphertext []byte) ([]byte, error) {
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, fmt.Errorf("failed to create cipher: %w", err)
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, fmt.Errorf("failed to create GCM: %w", err)
	}
	plaintext, err := gcm.Open(nil, nonce, ciphertext, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to decrypt payload: %w", err)
	}
	return plaintext, nil
}

func EncryptHIPPayload(document []byte, remoteKeyMaterial KeyMaterial) (*EncryptedPayload, KeyMaterial, error) {
	remotePublicKeyBytes, err := base64.StdEncoding.DecodeString(remoteKeyMaterial.DHPublicKey.KeyValue)
	if err != nil {
		return nil, KeyMaterial{}, fmt.Errorf("failed to decode remote public key: %w", err)
	}

	privateKeyBytes, publicKeyBytes, err := GenerateX25519KeyPair(rand.Reader)
	if err != nil {
		return nil, KeyMaterial{}, err
	}

	sharedSecret, err := DeriveX25519SharedSecret(privateKeyBytes, remotePublicKeyBytes)
	if err != nil {
		return nil, KeyMaterial{}, err
	}

	localNonceBytes := make([]byte, 20)
	if _, err := io.ReadFull(rand.Reader, localNonceBytes); err != nil {
		return nil, KeyMaterial{}, fmt.Errorf("failed to generate HIP nonce: %w", err)
	}
	localNonce := base64.StdEncoding.EncodeToString(localNonceBytes)

	sessionKey, err := DeriveABDMSessionKey(sharedSecret, remoteKeyMaterial.Nonce, localNonce)
	if err != nil {
		return nil, KeyMaterial{}, err
	}

	ciphertext, aesNonce, err := EncryptPayloadAESGCM(sessionKey, document, rand.Reader)
	if err != nil {
		return nil, KeyMaterial{}, err
	}

	return &EncryptedPayload{
			Ciphertext: append(aesNonce, ciphertext...),
			Nonce:      aesNonce,
		}, KeyMaterial{
			CryptoAlg: "ECDH",
			Curve:     "Curve25519",
			DHPublicKey: DHPublicKey{
				Expiry:     timeNowUTC().Add(10 * time.Minute),
				Parameters: "Curve25519/32byteBase64",
				KeyValue:   base64.StdEncoding.EncodeToString(publicKeyBytes),
			},
			Nonce: localNonce,
		}, nil
}

var timeNowUTC = func() time.Time {
	return time.Now().UTC()
}

// ExtractSignature extracts the signature from HTTP headers.
func ExtractSignature(r *http.Request) string {
	// Try X-Signature header first
	if sig := r.Header.Get("X-Signature"); sig != "" {
		return sig
	}

	// Try X-HIP-Signature for HIP callbacks
	if sig := r.Header.Get("X-HIP-Signature"); sig != "" {
		return sig
	}

	// Try X-HIU-Signature for HIU callbacks
	if sig := r.Header.Get("X-HIU-Signature"); sig != "" {
		return sig
	}

	return ""
}

// VerifyRequestAuthenticity performs full request verification.
func (sm *SecurityManager) VerifyRequestAuthenticity(r *http.Request, body []byte) error {
	if !sm.enableVerification {
		return nil
	}

	signature := ExtractSignature(r)
	if signature == "" {
		return &SecurityError{
			Code:    "MISSING_SIGNATURE",
			Message: "Request signature is missing",
		}
	}

	if err := sm.VerifyCallbackSignature(r, body, signature); err != nil {
		return &SecurityError{
			Code:    "INVALID_SIGNATURE",
			Message: fmt.Sprintf("Signature verification failed: %v", err),
		}
	}

	return nil
}

// SecurityError represents a security-related error.
type SecurityError struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

func (e *SecurityError) Error() string {
	return fmt.Sprintf("%s: %s", e.Code, e.Message)
}

// IsSecurityError checks if an error is a SecurityError.
func IsSecurityError(err error) (*SecurityError, bool) {
	if err == nil {
		return nil, false
	}

	if se, ok := err.(*SecurityError); ok {
		return se, true
	}
	return nil, false
}

// HashSensitiveData creates a hash of sensitive data for logging (without storing actual value).
func HashSensitiveData(data string) string {
	hash := sha256.Sum256([]byte(data))
	return base64.RawURLEncoding.EncodeToString(hash[:16]) // First 16 bytes only
}

// MaskABHANumber masks an ABHA number for logging.
func MaskABHANumber(abha string) string {
	if len(abha) <= 8 {
		return "****"
	}
	return abha[:4] + "****" + abha[len(abha)-4:]
}

// MaskMobile masks a mobile number for logging.
func MaskMobile(mobile string) string {
	if len(mobile) <= 4 {
		return "****"
	}
	return "****" + mobile[len(mobile)-4:]
}

// SanitizeForLogging sanitizes data for logging.
func SanitizeForLogging(data map[string]any) map[string]any {
	sanitized := make(map[string]any)

	for k, v := range data {
		switch k {
		case "abha_number", "healthId", "healthIdNumber":
			if s, ok := v.(string); ok {
				sanitized[k] = MaskABHANumber(s)
			}
		case "mobile", "phone":
			if s, ok := v.(string); ok {
				sanitized[k] = MaskMobile(s)
			}
		case "aadhaar_number":
			sanitized[k] = "****"
		case "otp", "password", "secret", "token":
			sanitized[k] = "[REDACTED]"
		default:
			sanitized[k] = v
		}
	}

	return sanitized
}

// errInvalidDataPushURL is returned when an HIU-supplied dataPushUrl must not be
// contacted. Callers surface a fixed message; the wrapped detail is server-side only.
var errInvalidDataPushURL = errors.New("invalid data push URL")

// ValidateDataPushURL checks an HIU-supplied dataPushUrl before encrypted
// health data is sent to it. The URL arrives in the callback body, so it is
// attacker-influenced input that must not become an SSRF or PHI exfiltration sink:
//   - only absolute https URLs without embedded credentials are accepted;
//   - when allowedHosts is non-empty the host must match an entry exactly, or a
//     "*.example.org" entry matches any subdomain of example.org;
//   - when requireAllowlist is true (production) an empty allowlist rejects everything.
func ValidateDataPushURL(rawURL string, allowedHosts []string, requireAllowlist bool) error {
	if strings.TrimSpace(rawURL) == "" {
		return fmt.Errorf("%w: empty", errInvalidDataPushURL)
	}

	parsed, err := url.Parse(rawURL)
	if err != nil {
		return fmt.Errorf("%w: unparseable", errInvalidDataPushURL)
	}
	if !strings.EqualFold(parsed.Scheme, "https") {
		return fmt.Errorf("%w: scheme must be https", errInvalidDataPushURL)
	}
	if parsed.User != nil {
		return fmt.Errorf("%w: credentials in URL are not allowed", errInvalidDataPushURL)
	}

	host := strings.ToLower(strings.TrimSuffix(parsed.Hostname(), "."))
	if host == "" {
		return fmt.Errorf("%w: missing host", errInvalidDataPushURL)
	}

	if len(allowedHosts) == 0 {
		if requireAllowlist {
			return fmt.Errorf("%w: no data push host allowlist configured", errInvalidDataPushURL)
		}
		return nil
	}

	for _, allowed := range allowedHosts {
		if dataPushHostMatches(host, allowed) {
			return nil
		}
	}
	return fmt.Errorf("%w: host is not allowlisted", errInvalidDataPushURL)
}

func dataPushHostMatches(host, allowed string) bool {
	allowed = strings.ToLower(strings.TrimSuffix(strings.TrimSpace(allowed), "."))
	if allowed == "" {
		return false
	}
	if suffix, ok := strings.CutPrefix(allowed, "*."); ok {
		if suffix == "" {
			return false
		}
		return strings.HasSuffix(host, "."+suffix)
	}
	return host == allowed
}

// ParseDataPushAllowedHosts parses a comma-separated host allowlist, dropping blanks.
func ParseDataPushAllowedHosts(raw string) []string {
	var hosts []string
	for _, part := range strings.Split(raw, ",") {
		part = strings.ToLower(strings.TrimSpace(part))
		if part != "" {
			hosts = append(hosts, part)
		}
	}
	return hosts
}

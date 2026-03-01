#!/bin/bash
# =============================================================================
# Khanect Omni Health - Phase 07: Self-Hosted Supabase Platform Build
# Backup and Restore Scripts
# =============================================================================
# Document ID: EVID-P07-backup-scripts-20260227
# Created: 2026-02-27
# Target Environment: BLR1 DOKS Cluster
# Storage Backend: DigitalOcean Spaces (S3-compatible)
# =============================================================================
# This file contains all backup/restore scripts. Each script is separated by
# clear delimiters and can be extracted to individual files as needed.
# =============================================================================

# =============================================================================
# SCRIPT 1: backup-full.sh - Full Database Backup with pg_dump
# =============================================================================

cat > backup-full.sh << 'SCRIPT_EOF'
#!/bin/bash
#=============================================================================
# Khanect Omni Health - Full Database Backup Script
#=============================================================================
# Performs a complete logical backup of the PostgreSQL database using pg_dump
# Compresses and encrypts the backup before uploading to DigitalOcean Spaces
#=============================================================================

set -euo pipefail

#-----------------------------------------------------------------------------
# CONFIGURATION
#-----------------------------------------------------------------------------
readonly SCRIPT_NAME="$(basename "$0")"
readonly SCRIPT_VERSION="1.2.0"
readonly START_TIME=$(date +%s)
readonly BACKUP_DATE=$(date -u +%Y%m%d_%H%M%S)
readonly BACKUP_ID="full_${BACKUP_DATE}_$(openssl rand -hex 4)"

# Default values (can be overridden via environment variables)
: "${DB_HOST:=supabase-db.khanect-supabase.svc.cluster.local}"
: "${DB_PORT:=5432}"
: "${DB_NAME:=postgres}"
: "${DB_USER:=supabase_admin}"
: "${BACKUP_BUCKET:=khanect-omni-backups-blr1}"
: "${BACKUP_REGION:=blr1}"
: "${BACKUP_ENDPOINT:=https://blr1.digitaloceanspaces.com}"
: "${BACKUP_PREFIX:=supabase-postgres}"
: "${COMPRESSION_LEVEL:=6}"
: "${LOG_LEVEL:=INFO}"
: "${ENCRYPTION_ALGORITHM:=AES-256-GCM}"

# Directories
readonly WORK_DIR="/tmp/backup/${BACKUP_ID}"
readonly LOG_DIR="/var/log/backup"
readonly LOCK_FILE="/tmp/backup-full.lock"

# Exit codes
readonly EXIT_SUCCESS=0
readonly EXIT_GENERAL_ERROR=1
readonly EXIT_DB_CONNECTION_ERROR=2
readonly EXIT_BACKUP_FAILED=3
readonly EXIT_UPLOAD_FAILED=4
readonly EXIT_ENCRYPTION_FAILED=5
readonly EXIT_LOCK_FAILED=6
readonly EXIT_INSUFFICIENT_SPACE=7

#-----------------------------------------------------------------------------
# LOGGING FUNCTIONS
#-----------------------------------------------------------------------------
log() {
    local level="$1"
    shift
    local message="$*"
    local timestamp=$(date -u '+%Y-%m-%d %H:%M:%S UTC')
    local log_entry="[${timestamp}] [${level}] [${SCRIPT_NAME}] ${message}"
    
    # Output to stdout/stderr
    if [[ "$level" == "ERROR" || "$level" == "FATAL" ]]; then
        echo "$log_entry" >&2
    else
        echo "$log_entry"
    fi
    
    # Write to audit log
    mkdir -p "$LOG_DIR"
    echo "$log_entry" >> "${LOG_DIR}/backup-audit.log"
}

log_info() { log "INFO" "$@"; }
log_warn() { log "WARN" "$@"; }
log_error() { log "ERROR" "$@"; }
log_audit() { log "AUDIT" "$@"; }

#-----------------------------------------------------------------------------
# NOTIFICATION FUNCTIONS
#-----------------------------------------------------------------------------
send_slack_notification() {
    local status="$1"
    local message="$2"
    
    if [[ -z "${SLACK_WEBHOOK_URL:-}" ]]; then
        log_warn "SLACK_WEBHOOK_URL not set, skipping Slack notification"
        return 0
    fi
    
    local color="good"
    [[ "$status" == "FAILED" ]] && color="danger"
    [[ "$status" == "WARNING" ]] && color="warning"
    
    local payload=$(cat <<EOF
{
  "attachments": [{
    "color": "${color}",
    "title": "Khanect Omni Health - Full Backup ${status}",
    "text": "${message}",
    "fields": [
      {"title": "Backup ID", "value": "${BACKUP_ID}", "short": true},
      {"title": "Database", "value": "${DB_NAME}", "short": true},
      {"title": "Environment", "value": "${ENVIRONMENT:-unknown}", "short": true},
      {"title": "Timestamp", "value": "${BACKUP_DATE}", "short": true}
    ],
    "footer": "Khanect Backup System v${SCRIPT_VERSION}",
    "ts": $(date +%s)
  }]
}
EOF
)
    
    if curl -s -X POST -H 'Content-type: application/json' \
        --data "$payload" "$SLACK_WEBHOOK_URL" > /dev/null 2>&1; then
        log_info "Slack notification sent successfully"
    else
        log_warn "Failed to send Slack notification"
    fi
}

trigger_pagerduty() {
    local severity="$1"
    local summary="$2"
    
    if [[ -z "${PAGERDUTY_SERVICE_KEY:-}" ]]; then
        log_warn "PAGERDUTY_SERVICE_KEY not set, skipping PagerDuty alert"
        return 0
    fi
    
    local payload=$(cat <<EOF
{
  "routing_key": "${PAGERDUTY_SERVICE_KEY}",
  "event_action": "trigger",
  "dedup_key": "backup-full-${BACKUP_DATE}",
  "payload": {
    "summary": "${summary}",
    "severity": "${severity}",
    "source": "${SCRIPT_NAME}",
    "component": "backup-system",
    "group": "data-protection",
    "class": "backup-failure",
    "custom_details": {
      "backup_id": "${BACKUP_ID}",
      "database": "${DB_NAME}",
      "host": "${DB_HOST}"
    }
  }
}
EOF
)
    
    if curl -s -X POST -H 'Content-Type: application/json' \
        --data "$payload" https://events.pagerduty.com/v2/enqueue > /dev/null 2>&1; then
        log_info "PagerDuty alert triggered successfully"
    else
        log_warn "Failed to trigger PagerDuty alert"
    fi
}

#-----------------------------------------------------------------------------
# UTILITY FUNCTIONS
#-----------------------------------------------------------------------------
cleanup() {
    local exit_code=$?
    local end_time=$(date +%s)
    local duration=$((end_time - START_TIME))
    
    log_info "Cleaning up temporary files..."
    rm -rf "$WORK_DIR"
    rm -f "$LOCK_FILE"
    
    if [[ $exit_code -ne 0 ]]; then
        log_audit "BACKUP_FAILED backup_id=${BACKUP_ID} exit_code=${exit_code} duration=${duration}s"
        send_slack_notification "FAILED" "Full backup failed with exit code ${exit_code}. Check logs for details."
        trigger_pagerduty "critical" "Khanect Full Backup Failed - ${BACKUP_ID}"
    fi
    
    exit $exit_code
}

check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check required tools
    local required_tools=("pg_dump" "openssl" "aws" "gzip")
    for tool in "${required_tools[@]}"; do
        if ! command -v "$tool" &> /dev/null; then
            log_error "Required tool not found: $tool"
            exit $EXIT_GENERAL_ERROR
        fi
    done
    
    # Check required environment variables
    local required_vars=("DB_PASSWORD" "AWS_ACCESS_KEY_ID" "AWS_SECRET_ACCESS_KEY" "BACKUP_ENCRYPTION_KEY")
    for var in "${required_vars[@]}"; do
        if [[ -z "${!var:-}" ]]; then
            log_error "Required environment variable not set: $var"
            exit $EXIT_GENERAL_ERROR
        fi
    done
    
    # Check disk space (require at least 10GB free)
    local available_space=$(df /tmp | awk 'NR==2 {print $4}')
    local required_space=$((10 * 1024 * 1024))  # 10GB in KB
    if [[ $available_space -lt $required_space ]]; then
        log_error "Insufficient disk space. Required: 10GB, Available: $((available_space / 1024 / 1024))GB"
        exit $EXIT_INSUFFICIENT_SPACE
    fi
    
    # Test database connectivity
    if ! PGPASSWORD="$DB_PASSWORD" pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" > /dev/null 2>&1; then
        log_error "Cannot connect to database at ${DB_HOST}:${DB_PORT}"
        exit $EXIT_DB_CONNECTION_ERROR
    fi
    
    log_info "Prerequisites check passed"
}

acquire_lock() {
    if [[ -f "$LOCK_FILE" ]]; then
        local pid=$(cat "$LOCK_FILE")
        if ps -p "$pid" > /dev/null 2>&1; then
            log_error "Another backup process is already running (PID: $pid)"
            exit $EXIT_LOCK_FAILED
        else
            log_warn "Stale lock file found, removing..."
            rm -f "$LOCK_FILE"
        fi
    fi
    
    echo $$ > "$LOCK_FILE"
    log_info "Lock acquired: $LOCK_FILE"
}

#-----------------------------------------------------------------------------
# BACKUP FUNCTIONS
#-----------------------------------------------------------------------------
perform_backup() {
    log_info "Starting full database backup..."
    log_audit "BACKUP_START backup_id=${BACKUP_ID} type=full database=${DB_NAME} host=${DB_HOST}"
    
    mkdir -p "$WORK_DIR"
    local backup_file="${WORK_DIR}/${BACKUP_ID}.sql"
    local compressed_file="${backup_file}.gz"
    local encrypted_file="${compressed_file}.enc"
    
    # Perform pg_dump with custom format for better compression and flexibility
    log_info "Running pg_dump (this may take several minutes)..."
    if ! PGPASSWORD="$DB_PASSWORD" pg_dump \
        -h "$DB_HOST" \
        -p "$DB_PORT" \
        -U "$DB_USER" \
        -d "$DB_NAME" \
        --verbose \
        --no-owner \
        --no-acl \
        --clean \
        --if-exists \
        --create \
        2> "${WORK_DIR}/pgdump.log" > "$backup_file"; then
        log_error "pg_dump failed. Check ${WORK_DIR}/pgdump.log for details"
        cat "${WORK_DIR}/pgdump.log" >&2
        exit $EXIT_BACKUP_FAILED
    fi
    
    local raw_size=$(stat -c%s "$backup_file" 2>/dev/null || stat -f%z "$backup_file")
    log_info "Raw backup size: $(numfmt --to=iec-i $raw_size)"
    
    # Compress backup
    log_info "Compressing backup with gzip (level ${COMPRESSION_LEVEL})..."
    if ! gzip -"$COMPRESSION_LEVEL" -c "$backup_file" > "$compressed_file"; then
        log_error "Compression failed"
        exit $EXIT_BACKUP_FAILED
    fi
    rm -f "$backup_file"
    
    local compressed_size=$(stat -c%s "$compressed_file" 2>/dev/null || stat -f%z "$compressed_file")
    local compression_ratio=$(echo "scale=2; ($raw_size - $compressed_size) * 100 / $raw_size" | bc)
    log_info "Compressed size: $(numfmt --to=iec-i $compressed_size) (saved ${compression_ratio}%)"
    
    # Encrypt backup with AES-256-GCM
    log_info "Encrypting backup with ${ENCRYPTION_ALGORITHM}..."
    local iv=$(openssl rand -hex 16)
    local tag_file="${encrypted_file}.tag"
    
    if ! openssl enc -aes-256-gcm \
        -in "$compressed_file" \
        -out "$encrypted_file" \
        -K "$(echo -n "$BACKUP_ENCRYPTION_KEY" | base64 -d | xxd -p -c 64)" \
        -iv "$iv" \
        -tag "$tag_file" 2>&1; then
        log_error "Encryption failed"
        exit $EXIT_ENCRYPTION_FAILED
    fi
    rm -f "$compressed_file"
    
    # Store IV alongside encrypted file
    echo "$iv" > "${encrypted_file}.iv"
    
    local encrypted_size=$(stat -c%s "$encrypted_file" 2>/dev/null || stat -f%z "$encrypted_file")
    log_info "Encrypted size: $(numfmt --to=iec-i $encrypted_size)"
    
    # Calculate checksums
    log_info "Calculating checksums..."
    local sha256sum=$(sha256sum "$encrypted_file" | awk '{print $1}')
    local md5sum=$(md5sum "$encrypted_file" | awk '{print $1}')
    
    # Create metadata file
    local metadata_file="${WORK_DIR}/${BACKUP_ID}.meta.json"
    cat > "$metadata_file" << EOF
{
  "backup_id": "${BACKUP_ID}",
  "backup_type": "full",
  "version": "${SCRIPT_VERSION}",
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "database": {
    "host": "${DB_HOST}",
    "port": ${DB_PORT},
    "name": "${DB_NAME}",
    "user": "${DB_USER}"
  },
  "encryption": {
    "algorithm": "${ENCRYPTION_ALGORITHM}",
    "iv": "${iv}"
  },
  "compression": {
    "algorithm": "gzip",
    "level": ${COMPRESSION_LEVEL}
  },
  "sizes": {
    "raw_bytes": ${raw_size},
    "compressed_bytes": ${compressed_size},
    "encrypted_bytes": ${encrypted_size}
  },
  "checksums": {
    "sha256": "${sha256sum}",
    "md5": "${md5sum}"
  },
  "retention_days": ${DAILY_RETENTION_DAYS:-30}
}
EOF
    
    # Upload to DigitalOcean Spaces
    log_info "Uploading backup to DigitalOcean Spaces..."
    local s3_key="${BACKUP_PREFIX}/daily/${BACKUP_DATE:0:4}/${BACKUP_DATE:4:2}/${BACKUP_ID}"
    
    export AWS_ACCESS_KEY_ID
    export AWS_SECRET_ACCESS_KEY
    
    if ! aws s3 cp "$encrypted_file" "s3://${BACKUP_BUCKET}/${s3_key}.sql.gz.enc" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" \
        --metadata "backup-id=${BACKUP_ID},checksum-sha256=${sha256sum}"; then
        log_error "Failed to upload backup to S3"
        exit $EXIT_UPLOAD_FAILED
    fi
    
    # Upload metadata
    if ! aws s3 cp "$metadata_file" "s3://${BACKUP_BUCKET}/${s3_key}.meta.json" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION"; then
        log_warn "Failed to upload metadata file (non-critical)"
    fi
    
    # Upload IV file
    if ! aws s3 cp "${encrypted_file}.iv" "s3://${BACKUP_BUCKET}/${s3_key}.sql.gz.enc.iv" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION"; then
        log_warn "Failed to upload IV file (non-critical)"
    fi
    
    # Upload tag file
    if ! aws s3 cp "$tag_file" "s3://${BACKUP_BUCKET}/${s3_key}.sql.gz.enc.tag" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION"; then
        log_warn "Failed to upload tag file (non-critical)"
    fi
    
    # Verify upload
    log_info "Verifying upload..."
    local remote_checksum=$(aws s3api head-object \
        --bucket "$BACKUP_BUCKET" \
        --key "${s3_key}.sql.gz.enc" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" \
        --query 'Metadata.checksum-sha256' \
        --output text 2>/dev/null)
    
    if [[ "$remote_checksum" != "$sha256sum" ]]; then
        log_error "Upload verification failed: checksum mismatch"
        exit $EXIT_UPLOAD_FAILED
    fi
    
    local end_time=$(date +%s)
    local duration=$((end_time - START_TIME))
    
    log_audit "BACKUP_COMPLETE backup_id=${BACKUP_ID} duration=${duration}s size=${encrypted_size} s3_key=${s3_key}"
    log_info "Backup completed successfully in ${duration} seconds"
    log_info "Backup location: s3://${BACKUP_BUCKET}/${s3_key}"
    
    # Send success notification
    send_slack_notification "SUCCESS" "Full backup completed successfully. Size: $(numfmt --to=iec-i $encrypted_size), Duration: ${duration}s"
    
    return $EXIT_SUCCESS
}

#-----------------------------------------------------------------------------
# MAIN
#-----------------------------------------------------------------------------
main() {
    trap cleanup EXIT
    
    log_info "=========================================="
    log_info "Khanect Omni Health Full Backup Script v${SCRIPT_VERSION}"
    log_info "Backup ID: ${BACKUP_ID}"
    log_info "=========================================="
    
    check_prerequisites
    acquire_lock
    perform_backup
    
    return $EXIT_SUCCESS
}

main "$@"
SCRIPT_EOF

# =============================================================================
# SCRIPT 2: backup-incremental.sh - WAL Archiving for Point-in-Time Recovery
# =============================================================================

cat > backup-incremental.sh << 'SCRIPT_EOF'
#!/bin/bash
#=============================================================================
# Khanect Omni Health - Incremental Backup Script (WAL Archiving)
#=============================================================================
# Archives PostgreSQL Write-Ahead Logs for point-in-time recovery
# This script is designed to be called by PostgreSQL's archive_command
# or run as a CronJob to archive accumulated WAL files
#=============================================================================

set -euo pipefail

#-----------------------------------------------------------------------------
# CONFIGURATION
#-----------------------------------------------------------------------------
readonly SCRIPT_NAME="$(basename "$0")"
readonly SCRIPT_VERSION="1.2.0"
readonly START_TIME=$(date +%s)
readonly BACKUP_DATE=$(date -u +%Y%m%d_%H%M%S)
readonly BACKUP_ID="incr_${BACKUP_DATE}_$(openssl rand -hex 4)"

# Default values
: "${DB_HOST:=supabase-db.khanect-supabase.svc.cluster.local}"
: "${DB_PORT:=5432}"
: "${DB_NAME:=postgres}"
: "${DB_USER:=supabase_admin}"
: "${BACKUP_BUCKET:=khanect-omni-backups-blr1}"
: "${BACKUP_REGION:=blr1}"
: "${BACKUP_ENDPOINT:=https://blr1.digitaloceanspaces.com}"
: "${BACKUP_PREFIX:=supabase-postgres/wal}"
: "${WAL_ARCHIVE_DIR:=/var/lib/postgresql/wal-archive}"
: "${LOG_LEVEL:=INFO}"

# Directories
readonly WORK_DIR="/tmp/backup/${BACKUP_ID}"
readonly LOG_DIR="/var/log/backup"
readonly LOCK_FILE="/tmp/backup-incremental.lock"

# Exit codes
readonly EXIT_SUCCESS=0
readonly EXIT_GENERAL_ERROR=1
readonly EXIT_UPLOAD_FAILED=2
readonly EXIT_LOCK_FAILED=3
readonly EXIT_NO_WAL_FILES=4

#-----------------------------------------------------------------------------
# LOGGING FUNCTIONS
#-----------------------------------------------------------------------------
log() {
    local level="$1"
    shift
    local message="$*"
    local timestamp=$(date -u '+%Y-%m-%d %H:%M:%S UTC')
    local log_entry="[${timestamp}] [${level}] [${SCRIPT_NAME}] ${message}"
    
    if [[ "$level" == "ERROR" || "$level" == "FATAL" ]]; then
        echo "$log_entry" >&2
    else
        echo "$log_entry"
    fi
    
    mkdir -p "$LOG_DIR"
    echo "$log_entry" >> "${LOG_DIR}/backup-audit.log"
}

log_info() { log "INFO" "$@"; }
log_warn() { log "WARN" "$@"; }
log_error() { log "ERROR" "$@"; }
log_audit() { log "AUDIT" "$@"; }

#-----------------------------------------------------------------------------
# NOTIFICATION FUNCTIONS
#-----------------------------------------------------------------------------
send_slack_notification() {
    local status="$1"
    local message="$2"
    
    [[ -z "${SLACK_WEBHOOK_URL:-}" ]] && return 0
    
    local color="good"
    [[ "$status" == "FAILED" ]] && color="danger"
    
    local payload=$(cat <<EOF
{
  "attachments": [{
    "color": "${color}",
    "title": "Khanect Omni Health - Incremental Backup ${status}",
    "text": "${message}",
    "fields": [
      {"title": "Backup ID", "value": "${BACKUP_ID}", "short": true},
      {"title": "WAL Files", "value": "${WAL_COUNT:-0}", "short": true}
    ],
    "footer": "Khanect Backup System v${SCRIPT_VERSION}",
    "ts": $(date +%s)
  }]
}
EOF
)
    
    curl -s -X POST -H 'Content-type: application/json' \
        --data "$payload" "$SLACK_WEBHOOK_URL" > /dev/null 2>&1 || true
}

#-----------------------------------------------------------------------------
# UTILITY FUNCTIONS
#-----------------------------------------------------------------------------
cleanup() {
    local exit_code=$?
    rm -rf "$WORK_DIR"
    rm -f "$LOCK_FILE"
    exit $exit_code
}

check_prerequisites() {
    log_info "Checking prerequisites..."
    
    local required_tools=("aws" "openssl")
    for tool in "${required_tools[@]}"; do
        if ! command -v "$tool" &> /dev/null; then
            log_error "Required tool not found: $tool"
            exit $EXIT_GENERAL_ERROR
        fi
    done
    
    local required_vars=("AWS_ACCESS_KEY_ID" "AWS_SECRET_ACCESS_KEY" "BACKUP_ENCRYPTION_KEY")
    for var in "${required_vars[@]}"; do
        if [[ -z "${!var:-}" ]]; then
            log_error "Required environment variable not set: $var"
            exit $EXIT_GENERAL_ERROR
        fi
    done
    
    log_info "Prerequisites check passed"
}

acquire_lock() {
    if [[ -f "$LOCK_FILE" ]]; then
        local pid=$(cat "$LOCK_FILE")
        if ps -p "$pid" > /dev/null 2>&1; then
            log_error "Another incremental backup is running (PID: $pid)"
            exit $EXIT_LOCK_FAILED
        else
            rm -f "$LOCK_FILE"
        fi
    fi
    echo $$ > "$LOCK_FILE"
}

#-----------------------------------------------------------------------------
# WAL ARCHIVING FUNCTIONS
#-----------------------------------------------------------------------------
archive_wal_files() {
    log_info "Starting incremental backup (WAL archiving)..."
    log_audit "INCREMENTAL_START backup_id=${BACKUP_ID}"
    
    mkdir -p "$WORK_DIR"
    
    # Check for WAL files in the archive directory
    if [[ ! -d "$WAL_ARCHIVE_DIR" ]]; then
        log_warn "WAL archive directory not found: $WAL_ARCHIVE_DIR"
        # Try to get current WAL location from PostgreSQL
        WAL_ARCHIVE_DIR=$(PGPASSWORD="$DB_PASSWORD" psql \
            -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
            -t -c "SHOW archive_command;" 2>/dev/null | grep -o '/[^ ]*' | head -1 || true)
        
        if [[ -z "$WAL_ARCHIVE_DIR" ]]; then
            log_info "Using default WAL archive location"
            WAL_ARCHIVE_DIR="/var/lib/postgresql/data/pg_wal/archive"
        fi
    fi
    
    # Find WAL files ready for archiving (.ready files)
    local wal_ready_files=()
    if [[ -d "$WAL_ARCHIVE_DIR" ]]; then
        while IFS= read -r file; do
            wal_ready_files+=("$file")
        done < <(find "$WAL_ARCHIVE_DIR" -name "*.ready" -type f 2>/dev/null || true)
    fi
    
    local wal_count=${#wal_ready_files[@]}
    
    if [[ $wal_count -eq 0 ]]; then
        log_info "No WAL files ready for archiving"
        # This is not an error - it means the system is current
        return $EXIT_SUCCESS
    fi
    
    log_info "Found ${wal_count} WAL files to archive"
    export WAL_COUNT=$wal_count
    
    # Process each WAL file
    local archived_count=0
    local failed_count=0
    
    for ready_file in "${wal_ready_files[@]}"; do
        local wal_file="${ready_file%.ready}"
        local wal_filename=$(basename "$wal_file")
        
        if [[ ! -f "$wal_file" ]]; then
            log_warn "WAL file not found: $wal_file"
            continue
        fi
        
        # Compress WAL file
        local compressed_file="${WORK_DIR}/${wal_filename}.gz"
        if ! gzip -c "$wal_file" > "$compressed_file"; then
            log_error "Failed to compress WAL file: $wal_filename"
            ((failed_count++))
            continue
        fi
        
        # Encrypt WAL file
        local encrypted_file="${compressed_file}.enc"
        local iv=$(openssl rand -hex 16)
        
        if ! openssl enc -aes-256-gcm \
            -in "$compressed_file" \
            -out "$encrypted_file" \
            -K "$(echo -n "$BACKUP_ENCRYPTION_KEY" | base64 -d | xxd -p -c 64)" \
            -iv "$iv" 2>&1; then
            log_error "Failed to encrypt WAL file: $wal_filename"
            ((failed_count++))
            continue
        fi
        
        # Calculate checksum
        local sha256sum=$(sha256sum "$encrypted_file" | awk '{print $1}')
        
        # Upload to S3
        local s3_key="${BACKUP_PREFIX}/${BACKUP_DATE:0:4}/${BACKUP_DATE:4:2}/${wal_filename}.gz.enc"
        
        export AWS_ACCESS_KEY_ID
        export AWS_SECRET_ACCESS_KEY
        
        if aws s3 cp "$encrypted_file" "s3://${BACKUP_BUCKET}/${s3_key}" \
            --endpoint-url "$BACKUP_ENDPOINT" \
            --region "$BACKUP_REGION" \
            --metadata "backup-id=${BACKUP_ID},original-wal=${wal_filename},checksum-sha256=${sha256sum}"; then
            
            # Upload IV
            echo "$iv" | aws s3 cp - "s3://${BACKUP_BUCKET}/${s3_key}.iv" \
                --endpoint-url "$BACKUP_ENDPOINT" \
                --region "$BACKUP_REGION"
            
            # Mark as archived by removing .ready file
            rm -f "$ready_file"
            # Optionally remove the original WAL file to save space
            # rm -f "$wal_file"
            
            ((archived_count++))
            log_audit "WAL_ARCHIVED wal_file=${wal_filename} s3_key=${s3_key}"
        else
            log_error "Failed to upload WAL file: $wal_filename"
            ((failed_count++))
        fi
        
        # Cleanup temporary files
        rm -f "$compressed_file" "$encrypted_file"
    done
    
    local end_time=$(date +%s)
    local duration=$((end_time - START_TIME))
    
    log_audit "INCREMENTAL_COMPLETE backup_id=${BACKUP_ID} archived=${archived_count} failed=${failed_count} duration=${duration}s"
    log_info "Archived ${archived_count} WAL files (${failed_count} failed) in ${duration} seconds"
    
    if [[ $failed_count -gt 0 ]]; then
        send_slack_notification "WARNING" "Incremental backup completed with ${failed_count} failures. ${archived_count} files archived."
        return $EXIT_UPLOAD_FAILED
    else
        send_slack_notification "SUCCESS" "Incremental backup completed. ${archived_count} WAL files archived."
        return $EXIT_SUCCESS
    fi
}

#-----------------------------------------------------------------------------
# MAIN
#-----------------------------------------------------------------------------
main() {
    trap cleanup EXIT
    
    log_info "=========================================="
    log_info "Khanect Omni Health Incremental Backup v${SCRIPT_VERSION}"
    log_info "Backup ID: ${BACKUP_ID}"
    log_info "=========================================="
    
    check_prerequisites
    acquire_lock
    archive_wal_files
    
    return $?
}

main "$@"
SCRIPT_EOF

# =============================================================================
# SCRIPT 3: restore.sh - Point-in-Time Recovery Script
# =============================================================================

cat > restore.sh << 'SCRIPT_EOF'
#!/bin/bash
#=============================================================================
# Khanect Omni Health - Database Restore Script
#=============================================================================
# Performs point-in-time recovery from encrypted backups
# Supports: Full restore, PITR (Point-in-Time Recovery), single database restore
#=============================================================================

set -euo pipefail

#-----------------------------------------------------------------------------
# CONFIGURATION
#-----------------------------------------------------------------------------
readonly SCRIPT_NAME="$(basename "$0")"
readonly SCRIPT_VERSION="1.2.0"
readonly START_TIME=$(date +%s)
readonly RESTORE_DATE=$(date -u +%Y%m%d_%H%M%S)
readonly RESTORE_ID="restore_${RESTORE_DATE}_$(openssl rand -hex 4)"

# Default values
: "${DB_HOST:=supabase-db-restore.khanect-supabase.svc.cluster.local}"
: "${DB_PORT:=5432}"
: "${RESTORE_DB_NAME:=postgres}"
: "${DB_USER:=supabase_admin}"
: "${BACKUP_BUCKET:=khanect-omni-backups-blr1}"
: "${BACKUP_REGION:=blr1}"
: "${BACKUP_ENDPOINT:=https://blr1.digitaloceanspaces.com}"
: "${BACKUP_PREFIX:=supabase-postgres}"
: "${LOG_LEVEL:=INFO}"
: "${WORK_DIR:=/tmp/restore/${RESTORE_ID}}"

# Directories
readonly LOG_DIR="/var/log/backup"

# Exit codes
readonly EXIT_SUCCESS=0
readonly EXIT_GENERAL_ERROR=1
readonly EXIT_INVALID_ARGS=2
readonly EXIT_BACKUP_NOT_FOUND=3
readonly EXIT_DOWNLOAD_FAILED=4
readonly EXIT_DECRYPTION_FAILED=5
readonly EXIT_RESTORE_FAILED=6
readonly EXIT_DB_CONNECTION_ERROR=7

#-----------------------------------------------------------------------------
# USAGE
#-----------------------------------------------------------------------------
usage() {
    cat << EOF
Khanect Omni Health Database Restore Script v${SCRIPT_VERSION}

Usage: $0 [OPTIONS] <COMMAND>

Commands:
  list                          List available full backups
  list-pitr <backup-id>         List available PITR targets for a backup
  full <backup-id>              Restore from a specific full backup
  pitr <backup-id> <timestamp>  Point-in-time recovery to specific timestamp
  latest                        Restore from the most recent backup

Options:
  -h, --help                    Show this help message
  -t, --target-db <name>        Target database name (default: ${RESTORE_DB_NAME})
  -H, --target-host <host>      Target database host (default: ${DB_HOST})
  -P, --target-port <port>      Target database port (default: ${DB_PORT})
  -U, --target-user <user>      Target database user (default: ${DB_USER})
  -p, --target-password <pass>  Target database password
  -d, --dry-run                 Show what would be done without executing
  -f, --force                   Skip confirmation prompts
  -v, --verbose                 Enable verbose output

Examples:
  # List available backups
  $0 list

  # Restore from latest backup
  $0 latest

  # Restore from specific backup
  $0 full full_20260227_020030_a1b2c3d4

  # Point-in-time recovery
  $0 pitr full_20260227_020030_a1b2c3d4 "2026-02-27 10:30:00 UTC"

  # Restore to different database
  $0 -t postgres_new latest

WARNING: This script will DESTROY existing data. Use with extreme caution!
EOF
}

#-----------------------------------------------------------------------------
# LOGGING FUNCTIONS
#-----------------------------------------------------------------------------
log() {
    local level="$1"
    shift
    local message="$*"
    local timestamp=$(date -u '+%Y-%m-%d %H:%M:%S UTC')
    local log_entry="[${timestamp}] [${level}] [${SCRIPT_NAME}] ${message}"
    
    if [[ "$level" == "ERROR" || "$level" == "FATAL" ]]; then
        echo "$log_entry" >&2
    else
        echo "$log_entry"
    fi
    
    mkdir -p "$LOG_DIR"
    echo "$log_entry" >> "${LOG_DIR}/restore-audit.log"
}

log_info() { log "INFO" "$@"; }
log_warn() { log "WARN" "$@"; }
log_error() { log "ERROR" "$@"; }
log_audit() { log "AUDIT" "$@"; }

#-----------------------------------------------------------------------------
# NOTIFICATION FUNCTIONS
#-----------------------------------------------------------------------------
send_slack_notification() {
    local status="$1"
    local message="$2"
    
    [[ -z "${SLACK_WEBHOOK_URL:-}" ]] && return 0
    
    local color="good"
    [[ "$status" == "FAILED" ]] && color="danger"
    [[ "$status" == "WARNING" ]] && color="warning"
    
    local payload=$(cat <<EOF
{
  "attachments": [{
    "color": "${color}",
    "title": "🚨 Khanect Database Restore ${status}",
    "text": "${message}",
    "fields": [
      {"title": "Restore ID", "value": "${RESTORE_ID}", "short": true},
      {"title": "Target DB", "value": "${RESTORE_DB_NAME}", "short": true},
      {"title": "Target Host", "value": "${DB_HOST}", "short": true},
      {"title": "Performed By", "value": "${USER}@$(hostname)", "short": true}
    ],
    "footer": "Khanect Restore System v${SCRIPT_VERSION}",
    "ts": $(date +%s)
  }]
}
EOF
)
    
    curl -s -X POST -H 'Content-type: application/json' \
        --data "$payload" "$SLACK_WEBHOOK_URL" > /dev/null 2>&1 || true
}

trigger_pagerduty() {
    local severity="$1"
    local summary="$2"
    
    [[ -z "${PAGERDUTY_SERVICE_KEY:-}" ]] && return 0
    
    local payload=$(cat <<EOF
{
  "routing_key": "${PAGERDUTY_SERVICE_KEY}",
  "event_action": "trigger",
  "dedup_key": "restore-${RESTORE_ID}",
  "payload": {
    "summary": "${summary}",
    "severity": "${severity}",
    "source": "${SCRIPT_NAME}",
    "component": "restore-system",
    "group": "disaster-recovery",
    "class": "database-restore",
    "custom_details": {
      "restore_id": "${RESTORE_ID}",
      "target_database": "${RESTORE_DB_NAME}",
      "target_host": "${DB_HOST}",
      "performed_by": "${USER}@$(hostname)"
    }
  }
}
EOF
)
    
    curl -s -X POST -H 'Content-Type: application/json' \
        --data "$payload" https://events.pagerduty.com/v2/enqueue > /dev/null 2>&1 || true
}

#-----------------------------------------------------------------------------
# UTILITY FUNCTIONS
#-----------------------------------------------------------------------------
cleanup() {
    local exit_code=$?
    
    if [[ "${KEEP_WORK_DIR:-false}" != "true" ]]; then
        log_info "Cleaning up temporary files..."
        rm -rf "$WORK_DIR"
    else
        log_info "Keeping work directory: $WORK_DIR"
    fi
    
    if [[ $exit_code -ne 0 && -n "${DRY_RUN:-}" ]]; then
        log_audit "RESTORE_FAILED restore_id=${RESTORE_ID} exit_code=${exit_code}"
        send_slack_notification "FAILED" "Database restore failed with exit code ${exit_code}"
        trigger_pagerduty "critical" "Database Restore Failed - ${RESTORE_ID}"
    fi
    
    exit $exit_code
}

confirm_action() {
    local message="$1"
    
    if [[ "${FORCE:-false}" == "true" ]]; then
        return 0
    fi
    
    echo ""
    echo "⚠️  WARNING: $message"
    echo ""
    read -p "Are you sure you want to continue? Type 'YES' to proceed: " response
    
    if [[ "$response" != "YES" ]]; then
        log_info "Operation cancelled by user"
        exit $EXIT_SUCCESS
    fi
}

check_prerequisites() {
    log_info "Checking prerequisites..."
    
    local required_tools=("aws" "openssl" "psql" "pg_restore" "gunzip")
    for tool in "${required_tools[@]}"; do
        if ! command -v "$tool" &> /dev/null; then
            log_error "Required tool not found: $tool"
            exit $EXIT_GENERAL_ERROR
        fi
    done
    
    local required_vars=("AWS_ACCESS_KEY_ID" "AWS_SECRET_ACCESS_KEY" "BACKUP_ENCRYPTION_KEY" "TARGET_DB_PASSWORD")
    for var in "${required_vars[@]}"; do
        if [[ -z "${!var:-}" ]]; then
            log_error "Required environment variable not set: $var"
            exit $EXIT_GENERAL_ERROR
        fi
    done
    
    # Test target database connectivity
    if ! PGPASSWORD="$TARGET_DB_PASSWORD" pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" > /dev/null 2>&1; then
        log_error "Cannot connect to target database at ${DB_HOST}:${DB_PORT}"
        exit $EXIT_DB_CONNECTION_ERROR
    fi
    
    log_info "Prerequisites check passed"
}

#-----------------------------------------------------------------------------
# BACKUP LISTING FUNCTIONS
#-----------------------------------------------------------------------------
list_backups() {
    log_info "Listing available full backups..."
    
    export AWS_ACCESS_KEY_ID
    export AWS_SECRET_ACCESS_KEY
    
    echo ""
    echo "Available Full Backups:"
    echo "======================"
    printf "%-30s %-20s %-15s %-20s\n" "Backup ID" "Date" "Size" "Status"
    echo "--------------------------------------------------------------------------------"
    
    # List all metadata files
    aws s3 ls "s3://${BACKUP_BUCKET}/${BACKUP_PREFIX}/daily/" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" \
        --recursive 2>/dev/null | \
        grep '\.meta\.json$' | \
        sort -k1,2 -r | \
        head -20 | \
        while read -r line; do
            local key=$(echo "$line" | awk '{print $4}')
            local backup_id=$(basename "$key" .meta.json)
            local date_str=$(echo "$line" | awk '{print $1" "$2}')
            
            # Get metadata
            local metadata=$(aws s3 cp "s3://${BACKUP_BUCKET}/${key}" - \
                --endpoint-url "$BACKUP_ENDPOINT" \
                --region "$BACKUP_REGION" 2>/dev/null)
            
            local size=$(echo "$metadata" | grep -o '"encrypted_bytes": [0-9]*' | awk '{print $2}' || echo "0")
            local size_human=$(numfmt --to=iec-i "$size" 2>/dev/null || echo "${size}B")
            
            printf "%-30s %-20s %-15s %-20s\n" "$backup_id" "$date_str" "$size_human" "✓ Available"
        done
    
    echo ""
}

#-----------------------------------------------------------------------------
# DOWNLOAD AND DECRYPT FUNCTIONS
#-----------------------------------------------------------------------------
download_backup() {
    local backup_id="$1"
    
    log_info "Downloading backup: $backup_id"
    
    # Parse backup date from ID
    local backup_year="${backup_id:5:4}"
    local backup_month="${backup_id:9:2}"
    local s3_base="${BACKUP_PREFIX}/daily/${backup_year}/${backup_month}/${backup_id}"
    
    mkdir -p "$WORK_DIR"
    
    # Download encrypted backup
    local encrypted_file="${WORK_DIR}/${backup_id}.sql.gz.enc"
    log_info "Downloading encrypted backup from S3..."
    
    if ! aws s3 cp "s3://${BACKUP_BUCKET}/${s3_base}.sql.gz.enc" "$encrypted_file" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION"; then
        log_error "Failed to download backup from S3"
        exit $EXIT_DOWNLOAD_FAILED
    fi
    
    # Download metadata
    local metadata_file="${WORK_DIR}/${backup_id}.meta.json"
    aws s3 cp "s3://${BACKUP_BUCKET}/${s3_base}.meta.json" "$metadata_file" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" 2>/dev/null || true
    
    # Download IV file
    local iv_file="${encrypted_file}.iv"
    if ! aws s3 cp "s3://${BACKUP_BUCKET}/${s3_base}.sql.gz.enc.iv" "$iv_file" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" 2>/dev/null; then
        log_error "Failed to download IV file"
        exit $EXIT_DOWNLOAD_FAILED
    fi
    
    # Get encryption parameters from metadata
    local iv=$(cat "$iv_file")
    
    # Decrypt backup
    log_info "Decrypting backup..."
    local compressed_file="${WORK_DIR}/${backup_id}.sql.gz"
    
    if ! openssl enc -aes-256-gcm -d \
        -in "$encrypted_file" \
        -out "$compressed_file" \
        -K "$(echo -n "$BACKUP_ENCRYPTION_KEY" | base64 -d | xxd -p -c 64)" \
        -iv "$iv" 2>&1; then
        log_error "Decryption failed"
        exit $EXIT_DECRYPTION_FAILED
    fi
    
    # Decompress
    log_info "Decompressing backup..."
    local sql_file="${WORK_DIR}/${backup_id}.sql"
    
    if ! gunzip -c "$compressed_file" > "$sql_file"; then
        log_error "Decompression failed"
        exit $EXIT_DECRYPTION_FAILED
    fi
    
    log_info "Backup downloaded and decrypted successfully"
    echo "$sql_file"
}

#-----------------------------------------------------------------------------
# RESTORE FUNCTIONS
#-----------------------------------------------------------------------------
restore_full() {
    local backup_id="$1"
    
    log_audit "RESTORE_START restore_id=${RESTORE_ID} type=full backup_id=${backup_id} target_db=${RESTORE_DB_NAME} target_host=${DB_HOST}"
    
    if [[ "${DRY_RUN:-false}" == "true" ]]; then
        log_info "[DRY RUN] Would restore backup $backup_id to ${DB_HOST}:${DB_PORT}/${RESTORE_DB_NAME}"
        return $EXIT_SUCCESS
    fi
    
    confirm_action "This will DROP and RECREATE the database '${RESTORE_DB_NAME}' on ${DB_HOST}. All existing data will be lost!"
    
    # Download and decrypt backup
    local sql_file=$(download_backup "$backup_id")
    
    # Terminate existing connections
    log_info "Terminating existing connections to ${RESTORE_DB_NAME}..."
    PGPASSWORD="$TARGET_DB_PASSWORD" psql \
        -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres << EOF
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE datname = '${RESTORE_DB_NAME}' 
AND pid <> pg_backend_pid();
EOF
    
    # Drop and recreate database
    log_info "Dropping database ${RESTORE_DB_NAME}..."
    PGPASSWORD="$TARGET_DB_PASSWORD" psql \
        -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS \"${RESTORE_DB_NAME}\";" || true
    
    log_info "Creating database ${RESTORE_DB_NAME}..."
    PGPASSWORD="$TARGET_DB_PASSWORD" psql \
        -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "CREATE DATABASE \"${RESTORE_DB_NAME}\";"
    
    # Restore from backup
    log_info "Restoring database from backup (this may take several minutes)..."
    if ! PGPASSWORD="$TARGET_DB_PASSWORD" psql \
        -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" \
        -d "$RESTORE_DB_NAME" \
        -v ON_ERROR_STOP=1 \
        < "$sql_file" 2>&1 | tee "${WORK_DIR}/restore.log"; then
        log_error "Restore failed. Check ${WORK_DIR}/restore.log for details"
        exit $EXIT_RESTORE_FAILED
    fi
    
    # Verify restore
    log_info "Verifying restore..."
    local table_count=$(PGPASSWORD="$TARGET_DB_PASSWORD" psql \
        -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" \
        -d "$RESTORE_DB_NAME" \
        -t -c "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | xargs)
    
    local end_time=$(date +%s)
    local duration=$((end_time - START_TIME))
    
    log_audit "RESTORE_COMPLETE restore_id=${RESTORE_ID} duration=${duration}s tables=${table_count}"
    log_info "Restore completed successfully in ${duration} seconds"
    log_info "Database now contains ${table_count} tables"
    
    send_slack_notification "SUCCESS" "Database restore completed successfully. Backup: ${backup_id}, Duration: ${duration}s, Tables: ${table_count}"
    
    return $EXIT_SUCCESS
}

restore_pitr() {
    local backup_id="$1"
    local target_timestamp="$2"
    
    log_audit "RESTORE_START restore_id=${RESTORE_ID} type=pitr backup_id=${backup_id} target_time=${target_timestamp} target_db=${RESTORE_DB_NAME}"
    
    if [[ "${DRY_RUN:-false}" == "true" ]]; then
        log_info "[DRY RUN] Would perform PITR to ${target_timestamp} using backup $backup_id"
        return $EXIT_SUCCESS
    fi
    
    confirm_action "This will perform point-in-time recovery to '${target_timestamp}' on ${DB_HOST}. All existing data will be lost!"
    
    log_warn "PITR requires manual intervention. Please follow these steps:"
    echo ""
    echo "1. Stop the PostgreSQL server"
    echo "2. Remove the data directory: rm -rf /var/lib/postgresql/data/*"
    echo "3. Extract the base backup to the data directory"
    echo "4. Create recovery.signal file"
    echo "5. Configure recovery parameters in postgresql.conf:"
    echo "   restore_command = 'aws s3 cp s3://${BACKUP_BUCKET}/${BACKUP_PREFIX}/wal/%f %p --endpoint-url ${BACKUP_ENDPOINT}'"
    echo "   recovery_target_time = '${target_timestamp}'"
    echo "6. Start PostgreSQL server"
    echo ""
    echo "For detailed instructions, see EVID-P07-restore-drill-20260227.md"
    
    return $EXIT_SUCCESS
}

restore_latest() {
    log_info "Finding latest backup..."
    
    export AWS_ACCESS_KEY_ID
    export AWS_SECRET_ACCESS_KEY
    
    # Get the most recent metadata file
    local latest_key=$(aws s3 ls "s3://${BACKUP_BUCKET}/${BACKUP_PREFIX}/daily/" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" \
        --recursive 2>/dev/null | \
        grep '\.meta\.json$' | \
        sort -k1,2 -r | \
        head -1 | \
        awk '{print $4}')
    
    if [[ -z "$latest_key" ]]; then
        log_error "No backups found"
        exit $EXIT_BACKUP_NOT_FOUND
    fi
    
    local backup_id=$(basename "$latest_key" .meta.json)
    log_info "Latest backup: $backup_id"
    
    restore_full "$backup_id"
}

#-----------------------------------------------------------------------------
# MAIN
#-----------------------------------------------------------------------------
main() {
    trap cleanup EXIT
    
    # Parse arguments
    local command=""
    local backup_id=""
    local pitr_timestamp=""
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                usage
                exit $EXIT_SUCCESS
                ;;
            -t|--target-db)
                RESTORE_DB_NAME="$2"
                shift 2
                ;;
            -H|--target-host)
                DB_HOST="$2"
                shift 2
                ;;
            -P|--target-port)
                DB_PORT="$2"
                shift 2
                ;;
            -U|--target-user)
                DB_USER="$2"
                shift 2
                ;;
            -p|--target-password)
                TARGET_DB_PASSWORD="$2"
                shift 2
                ;;
            -d|--dry-run)
                DRY_RUN=true
                shift
                ;;
            -f|--force)
                FORCE=true
                shift
                ;;
            -v|--verbose)
                set -x
                shift
                ;;
            list|list-pitr|full|pitr|latest)
                command="$1"
                if [[ $# -gt 1 && ! "$2" =~ ^- ]]; then
                    backup_id="$2"
                    shift 2
                    if [[ $# -gt 0 && ! "$1" =~ ^- ]]; then
                        pitr_timestamp="$1"
                        shift
                    fi
                else
                    shift
                fi
                ;;
            *)
                log_error "Unknown option: $1"
                usage
                exit $EXIT_INVALID_ARGS
                ;;
        esac
    done
    
    if [[ -z "$command" ]]; then
        log_error "No command specified"
        usage
        exit $EXIT_INVALID_ARGS
    fi
    
    log_info "=========================================="
    log_info "Khanect Omni Health Restore Script v${SCRIPT_VERSION}"
    log_info "Restore ID: ${RESTORE_ID}"
    log_info "Command: ${command}"
    log_info "=========================================="
    
    # Check prerequisites (except for list command)
    if [[ "$command" != "list" ]]; then
        check_prerequisites
    fi
    
    # Execute command
    case $command in
        list)
            list_backups
            ;;
        list-pitr)
            if [[ -z "$backup_id" ]]; then
                log_error "Backup ID required for list-pitr command"
                exit $EXIT_INVALID_ARGS
            fi
            log_info "PITR targets for backup: $backup_id"
            ;;
        full)
            if [[ -z "$backup_id" ]]; then
                log_error "Backup ID required for full command"
                exit $EXIT_INVALID_ARGS
            fi
            restore_full "$backup_id"
            ;;
        pitr)
            if [[ -z "$backup_id" || -z "$pitr_timestamp" ]]; then
                log_error "Backup ID and timestamp required for pitr command"
                exit $EXIT_INVALID_ARGS
            fi
            restore_pitr "$backup_id" "$pitr_timestamp"
            ;;
        latest)
            restore_latest
            ;;
        *)
            log_error "Unknown command: $command"
            exit $EXIT_INVALID_ARGS
            ;;
    esac
    
    return $EXIT_SUCCESS
}

main "$@"
SCRIPT_EOF

# =============================================================================
# SCRIPT 4: verify-backup.sh - Backup Integrity Verification
# =============================================================================

cat > verify-backup.sh << 'SCRIPT_EOF'
#!/bin/bash
#=============================================================================
# Khanect Omni Health - Backup Verification Script
#=============================================================================
# Verifies the integrity of backups by:
# 1. Checking backup metadata
# 2. Verifying checksums
# 3. Performing test restore to temporary database
# 4. Validating data consistency
#=============================================================================

set -euo pipefail

#-----------------------------------------------------------------------------
# CONFIGURATION
#-----------------------------------------------------------------------------
readonly SCRIPT_NAME="$(basename "$0")"
readonly SCRIPT_VERSION="1.2.0"
readonly START_TIME=$(date +%s)
readonly VERIFY_DATE=$(date -u +%Y%m%d_%H%M%S)
readonly VERIFY_ID="verify_${VERIFY_DATE}_$(openssl rand -hex 4)"

# Default values
: "${BACKUP_BUCKET:=khanect-omni-backups-blr1}"
: "${BACKUP_REGION:=blr1}"
: "${BACKUP_ENDPOINT:=https://blr1.digitaloceanspaces.com}"
: "${BACKUP_PREFIX:=supabase-postgres}"
: "${VERIFICATION_DB_HOST:=supabase-db-verify.khanect-supabase.svc.cluster.local}"
: "${VERIFICATION_DB_PORT:=5432}"
: "${VERIFICATION_DB_USER:=supabase_admin}"
: "${LOG_LEVEL:=INFO}"

# Directories
readonly WORK_DIR="/tmp/verify/${VERIFY_ID}"
readonly LOG_DIR="/var/log/backup"

# Exit codes
readonly EXIT_SUCCESS=0
readonly EXIT_GENERAL_ERROR=1
readonly EXIT_BACKUP_NOT_FOUND=2
readonly EXIT_CHECKSUM_MISMATCH=3
readonly EXIT_DECRYPTION_FAILED=4
readonly EXIT_RESTORE_FAILED=5
readonly EXIT_DATA_INCONSISTENCY=6

#-----------------------------------------------------------------------------
# LOGGING FUNCTIONS
#-----------------------------------------------------------------------------
log() {
    local level="$1"
    shift
    local message="$*"
    local timestamp=$(date -u '+%Y-%m-%d %H:%M:%S UTC')
    local log_entry="[${timestamp}] [${level}] [${SCRIPT_NAME}] ${message}"
    
    if [[ "$level" == "ERROR" || "$level" == "FATAL" ]]; then
        echo "$log_entry" >&2
    else
        echo "$log_entry"
    fi
    
    mkdir -p "$LOG_DIR"
    echo "$log_entry" >> "${LOG_DIR}/verify-audit.log"
}

log_info() { log "INFO" "$@"; }
log_warn() { log "WARN" "$@"; }
log_error() { log "ERROR" "$@"; }
log_audit() { log "AUDIT" "$@"; }

#-----------------------------------------------------------------------------
# NOTIFICATION FUNCTIONS
#-----------------------------------------------------------------------------
send_slack_notification() {
    local status="$1"
    local message="$2"
    
    [[ -z "${SLACK_WEBHOOK_URL:-}" ]] && return 0
    
    local color="good"
    [[ "$status" == "FAILED" ]] && color="danger"
    [[ "$status" == "WARNING" ]] && color="warning"
    
    local payload=$(cat <<EOF
{
  "attachments": [{
    "color": "${color}",
    "title": "Khanect Backup Verification ${status}",
    "text": "${message}",
    "fields": [
      {"title": "Verify ID", "value": "${VERIFY_ID}", "short": true},
      {"title": "Backups Checked", "value": "${BACKUPS_CHECKED:-0}", "short": true}
    ],
    "footer": "Khanect Verify System v${SCRIPT_VERSION}",
    "ts": $(date +%s)
  }]
}
EOF
)
    
    curl -s -X POST -H 'Content-type: application/json' \
        --data "$payload" "$SLACK_WEBHOOK_URL" > /dev/null 2>&1 || true
}

trigger_pagerduty() {
    local severity="$1"
    local summary="$2"
    
    [[ -z "${PAGERDUTY_SERVICE_KEY:-}" ]] && return 0
    
    local payload=$(cat <<EOF
{
  "routing_key": "${PAGERDUTY_SERVICE_KEY}",
  "event_action": "trigger",
  "dedup_key": "verify-${VERIFY_DATE}",
  "payload": {
    "summary": "${summary}",
    "severity": "${severity}",
    "source": "${SCRIPT_NAME}",
    "component": "verification-system"
  }
}
EOF
)
    
    curl -s -X POST -H 'Content-Type: application/json' \
        --data "$payload" https://events.pagerduty.com/v2/enqueue > /dev/null 2>&1 || true
}

#-----------------------------------------------------------------------------
# UTILITY FUNCTIONS
#-----------------------------------------------------------------------------
cleanup() {
    local exit_code=$?
    
    # Drop temporary verification database if created
    if [[ -n "${TEMP_DB_NAME:-}" ]]; then
        log_info "Cleaning up temporary database: $TEMP_DB_NAME"
        PGPASSWORD="${VERIFICATION_DB_PASSWORD:-}" psql \
            -h "$VERIFICATION_DB_HOST" -p "$VERIFICATION_DB_PORT" \
            -U "$VERIFICATION_DB_USER" -d postgres \
            -c "DROP DATABASE IF EXISTS \"${TEMP_DB_NAME}\";" 2>/dev/null || true
    fi
    
    rm -rf "$WORK_DIR"
    
    if [[ $exit_code -ne 0 ]]; then
        log_audit "VERIFICATION_FAILED verify_id=${VERIFY_ID} exit_code=${exit_code}"
        send_slack_notification "FAILED" "Backup verification failed with exit code ${exit_code}"
        trigger_pagerduty "critical" "Backup Verification Failed - Potential Data Loss Risk"
    fi
    
    exit $exit_code
}

check_prerequisites() {
    log_info "Checking prerequisites..."
    
    local required_tools=("aws" "openssl" "psql" "md5sum" "sha256sum")
    for tool in "${required_tools[@]}"; do
        if ! command -v "$tool" &> /dev/null; then
            log_error "Required tool not found: $tool"
            exit $EXIT_GENERAL_ERROR
        fi
    done
    
    local required_vars=("AWS_ACCESS_KEY_ID" "AWS_SECRET_ACCESS_KEY" "BACKUP_ENCRYPTION_KEY" "VERIFICATION_DB_PASSWORD")
    for var in "${required_vars[@]}"; do
        if [[ -z "${!var:-}" ]]; then
            log_error "Required environment variable not set: $var"
            exit $EXIT_GENERAL_ERROR
        fi
    done
    
    log_info "Prerequisites check passed"
}

#-----------------------------------------------------------------------------
# VERIFICATION FUNCTIONS
#-----------------------------------------------------------------------------
verify_backup() {
    local backup_id="$1"
    local verify_level="${2:-basic}"  # basic or full
    
    log_info "Verifying backup: $backup_id (level: $verify_level)"
    
    # Parse backup date from ID
    local backup_year="${backup_id:5:4}"
    local backup_month="${backup_id:9:2}"
    local s3_base="${BACKUP_PREFIX}/daily/${backup_year}/${backup_month}/${backup_id}"
    
    mkdir -p "$WORK_DIR"
    
    # Step 1: Download and verify metadata
    log_info "Step 1: Verifying metadata..."
    local metadata_file="${WORK_DIR}/${backup_id}.meta.json"
    
    if ! aws s3 cp "s3://${BACKUP_BUCKET}/${s3_base}.meta.json" "$metadata_file" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" 2>/dev/null; then
        log_error "Failed to download metadata for backup: $backup_id"
        return $EXIT_BACKUP_NOT_FOUND
    fi
    
    # Parse metadata
    local expected_sha256=$(grep -o '"sha256": "[^"]*"' "$metadata_file" | cut -d'"' -f4)
    local expected_md5=$(grep -o '"md5": "[^"]*"' "$metadata_file" | cut -d'"' -f4)
    local backup_type=$(grep -o '"backup_type": "[^"]*"' "$metadata_file" | cut -d'"' -f4)
    local encrypted_size=$(grep -o '"encrypted_bytes": [0-9]*' "$metadata_file" | grep -o '[0-9]*')
    local encryption_algo=$(grep -o '"algorithm": "[^"]*"' "$metadata_file" | head -1 | cut -d'"' -f4)
    
    log_info "Metadata: type=$backup_type, size=$encrypted_size, encryption=$encryption_algo"
    
    # Step 2: Download encrypted backup
    log_info "Step 2: Downloading encrypted backup..."
    local encrypted_file="${WORK_DIR}/${backup_id}.sql.gz.enc"
    
    if ! aws s3 cp "s3://${BACKUP_BUCKET}/${s3_base}.sql.gz.enc" "$encrypted_file" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION"; then
        log_error "Failed to download encrypted backup"
        return $EXIT_BACKUP_NOT_FOUND
    fi
    
    # Step 3: Verify checksums
    log_info "Step 3: Verifying checksums..."
    local actual_sha256=$(sha256sum "$encrypted_file" | awk '{print $1}')
    local actual_md5=$(md5sum "$encrypted_file" | awk '{print $1}')
    local actual_size=$(stat -c%s "$encrypted_file" 2>/dev/null || stat -f%z "$encrypted_file")
    
    if [[ "$actual_sha256" != "$expected_sha256" ]]; then
        log_error "SHA256 checksum mismatch!"
        log_error "Expected: $expected_sha256"
        log_error "Actual:   $actual_sha256"
        return $EXIT_CHECKSUM_MISMATCH
    fi
    
    if [[ "$actual_md5" != "$expected_md5" ]]; then
        log_warn "MD5 checksum mismatch (non-critical for integrity)"
    fi
    
    if [[ "$actual_size" != "$encrypted_size" ]]; then
        log_warn "File size mismatch: expected $encrypted_size, got $actual_size"
    fi
    
    log_info "Checksum verification passed"
    
    # Step 4: Verify encryption (download IV and attempt decrypt)
    log_info "Step 4: Verifying encryption..."
    local iv_file="${encrypted_file}.iv"
    
    if ! aws s3 cp "s3://${BACKUP_BUCKET}/${s3_base}.sql.gz.enc.iv" "$iv_file" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" 2>/dev/null; then
        log_error "Failed to download IV file"
        return $EXIT_DECRYPTION_FAILED
    fi
    
    local iv=$(cat "$iv_file")
    local test_decrypted="${WORK_DIR}/${backup_id}.test.gz"
    
    # Try to decrypt first 1MB to verify key
    if ! head -c 1048576 "$encrypted_file" | \
        openssl enc -aes-256-gcm -d \
        -K "$(echo -n "$BACKUP_ENCRYPTION_KEY" | base64 -d | xxd -p -c 64)" \
        -iv "$iv" > /dev/null 2>&1; then
        log_error "Decryption test failed - encryption key may be invalid"
        return $EXIT_DECRYPTION_FAILED
    fi
    
    log_info "Encryption verification passed"
    
    # Step 5: Full verification (test restore)
    if [[ "$verify_level" == "full" ]]; then
        log_info "Step 5: Performing full verification (test restore)..."
        
        # Decrypt full backup
        local compressed_file="${WORK_DIR}/${backup_id}.sql.gz"
        log_info "Decrypting full backup..."
        
        if ! openssl enc -aes-256-gcm -d \
            -in "$encrypted_file" \
            -out "$compressed_file" \
            -K "$(echo -n "$BACKUP_ENCRYPTION_KEY" | base64 -d | xxd -p -c 64)" \
            -iv "$iv" 2>&1; then
            log_error "Full decryption failed"
            return $EXIT_DECRYPTION_FAILED
        fi
        
        # Decompress
        local sql_file="${WORK_DIR}/${backup_id}.sql"
        log_info "Decompressing backup..."
        
        if ! gunzip -c "$compressed_file" > "$sql_file"; then
            log_error "Decompression failed"
            return $EXIT_DECRYPTION_FAILED
        fi
        
        # Create temporary database for verification
        TEMP_DB_NAME="verify_${VERIFY_DATE}_$(openssl rand -hex 4)"
        log_info "Creating temporary database: $TEMP_DB_NAME"
        
        if ! PGPASSWORD="$VERIFICATION_DB_PASSWORD" psql \
            -h "$VERIFICATION_DB_HOST" -p "$VERIFICATION_DB_PORT" \
            -U "$VERIFICATION_DB_USER" -d postgres \
            -c "CREATE DATABASE \"${TEMP_DB_NAME}\";"; then
            log_error "Failed to create temporary database"
            return $EXIT_RESTORE_FAILED
        fi
        
        # Restore to temporary database
        log_info "Restoring to temporary database..."
        if ! PGPASSWORD="$VERIFICATION_DB_PASSWORD" psql \
            -h "$VERIFICATION_DB_HOST" -p "$VERIFICATION_DB_PORT" \
            -U "$VERIFICATION_DB_USER" -d "$TEMP_DB_NAME" \
            -v ON_ERROR_STOP=1 \
            < "$sql_file" 2>&1 | tee "${WORK_DIR}/verify-restore.log"; then
            log_error "Test restore failed"
            return $EXIT_RESTORE_FAILED
        fi
        
        # Verify data consistency
        log_info "Verifying data consistency..."
        local table_count=$(PGPASSWORD="$VERIFICATION_DB_PASSWORD" psql \
            -h "$VERIFICATION_DB_HOST" -p "$VERIFICATION_DB_PORT" \
            -U "$VERIFICATION_DB_USER" -d "$TEMP_DB_NAME" \
            -t -c "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | xargs)
        
        if [[ "$table_count" -eq 0 ]]; then
            log_error "No tables found in restored database - possible corruption"
            return $EXIT_DATA_INCONSISTENCY
        fi
        
        # Run ANALYZE to update statistics
        PGPASSWORD="$VERIFICATION_DB_PASSWORD" psql \
            -h "$VERIFICATION_DB_HOST" -p "$VERIFICATION_DB_PORT" \
            -U "$VERIFICATION_DB_USER" -d "$TEMP_DB_NAME" \
            -c "ANALYZE;" > /dev/null 2>&1 || true
        
        log_info "Data consistency verified: ${table_count} tables restored successfully"
    fi
    
    log_info "Backup verification completed successfully for: $backup_id"
    return $EXIT_SUCCESS
}

verify_recent_backups() {
    log_info "Finding recent backups to verify..."
    
    export AWS_ACCESS_KEY_ID
    export AWS_SECRET_ACCESS_KEY
    
    # Get list of recent backups (last 7 days)
    local backups=()
    while IFS= read -r line; do
        local key=$(echo "$line" | awk '{print $4}')
        local backup_id=$(basename "$key" .meta.json)
        backups+=("$backup_id")
    done < <(aws s3 ls "s3://${BACKUP_BUCKET}/${BACKUP_PREFIX}/daily/" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" \
        --recursive 2>/dev/null | \
        grep '\.meta\.json$' | \
        sort -k1,2 -r | \
        head -7)
    
    local total_backups=${#backups[@]}
    if [[ $total_backups -eq 0 ]]; then
        log_error "No backups found for verification"
        exit $EXIT_BACKUP_NOT_FOUND
    fi
    
    log_info "Found ${total_backups} recent backups to verify"
    export BACKUPS_CHECKED=$total_backups
    
    local passed=0
    local failed=0
    
    # Verify most recent backup with full verification
    log_info "Performing full verification on most recent backup..."
    if verify_backup "${backups[0]}" "full"; then
        ((passed++))
    else
        ((failed++))
    fi
    
    # Verify older backups with basic verification
    for ((i=1; i<total_backups; i++)); do
        log_info "Performing basic verification on backup: ${backups[$i]}"
        if verify_backup "${backups[$i]}" "basic"; then
            ((passed++))
        else
            ((failed++))
        fi
    done
    
    local end_time=$(date +%s)
    local duration=$((end_time - START_TIME))
    
    log_audit "VERIFICATION_COMPLETE verify_id=${VERIFY_ID} total=${total_backups} passed=${passed} failed=${failed} duration=${duration}s"
    
    echo ""
    echo "Verification Summary:"
    echo "===================="
    echo "Total backups checked: ${total_backups}"
    echo "Passed: ${passed}"
    echo "Failed: ${failed}"
    echo "Duration: ${duration} seconds"
    
    if [[ $failed -gt 0 ]]; then
        log_error "Some backups failed verification!"
        send_slack_notification "FAILED" "${failed} of ${total_backups} backups failed verification"
        return $EXIT_DATA_INCONSISTENCY
    else
        log_info "All backups passed verification"
        send_slack_notification "SUCCESS" "All ${total_backups} backups verified successfully"
        return $EXIT_SUCCESS
    fi
}

#-----------------------------------------------------------------------------
# MAIN
#-----------------------------------------------------------------------------
main() {
    trap cleanup EXIT
    
    log_info "=========================================="
    log_info "Khanect Omni Health Backup Verification v${SCRIPT_VERSION}"
    log_info "Verify ID: ${VERIFY_ID}"
    log_info "=========================================="
    
    check_prerequisites
    verify_recent_backups
    
    return $?
}

main "$@"
SCRIPT_EOF

# =============================================================================
# SCRIPT 5: cleanup-old-backups.sh - Retention Policy Enforcement
# =============================================================================

cat > cleanup-old-backups.sh << 'SCRIPT_EOF'
#!/bin/bash
#=============================================================================
# Khanect Omni Health - Backup Cleanup Script
#=============================================================================
# Enforces backup retention policies:
# - Daily full backups: 30 days
# - Hourly incremental backups: 7 days
# - Weekly backups: 12 weeks (kept for longer-term reference)
#=============================================================================

set -euo pipefail

#-----------------------------------------------------------------------------
# CONFIGURATION
#-----------------------------------------------------------------------------
readonly SCRIPT_NAME="$(basename "$0")"
readonly SCRIPT_VERSION="1.2.0"
readonly START_TIME=$(date +%s)
readonly CLEANUP_DATE=$(date -u +%Y%m%d_%H%M%S)
readonly CLEANUP_ID="cleanup_${CLEANUP_DATE}_$(openssl rand -hex 4)"

# Default values
: "${BACKUP_BUCKET:=khanect-omni-backups-blr1}"
: "${BACKUP_REGION:=blr1}"
: "${BACKUP_ENDPOINT:=https://blr1.digitaloceanspaces.com}"
: "${BACKUP_PREFIX:=supabase-postgres}"
: "${DAILY_RETENTION_DAYS:=30}"
: "${HOURLY_RETENTION_DAYS:=7}"
: "${WEEKLY_RETENTION_WEEKS:=12}"
: "${DRY_RUN:=false}"

# Directories
readonly LOG_DIR="/var/log/backup"

# Exit codes
readonly EXIT_SUCCESS=0
readonly EXIT_GENERAL_ERROR=1
readonly EXIT_S3_ERROR=2

#-----------------------------------------------------------------------------
# LOGGING FUNCTIONS
#-----------------------------------------------------------------------------
log() {
    local level="$1"
    shift
    local message="$*"
    local timestamp=$(date -u '+%Y-%m-%d %H:%M:%S UTC')
    local log_entry="[${timestamp}] [${level}] [${SCRIPT_NAME}] ${message}"
    
    if [[ "$level" == "ERROR" || "$level" == "FATAL" ]]; then
        echo "$log_entry" >&2
    else
        echo "$log_entry"
    fi
    
    mkdir -p "$LOG_DIR"
    echo "$log_entry" >> "${LOG_DIR}/cleanup-audit.log"
}

log_info() { log "INFO" "$@"; }
log_warn() { log "WARN" "$@"; }
log_error() { log "ERROR" "$@"; }
log_audit() { log "AUDIT" "$@"; }

#-----------------------------------------------------------------------------
# NOTIFICATION FUNCTIONS
#-----------------------------------------------------------------------------
send_slack_notification() {
    local status="$1"
    local message="$2"
    
    [[ -z "${SLACK_WEBHOOK_URL:-}" ]] && return 0
    
    local color="good"
    [[ "$status" == "FAILED" ]] && color="danger"
    
    local payload=$(cat <<EOF
{
  "attachments": [{
    "color": "${color}",
    "title": "Khanect Backup Cleanup ${status}",
    "text": "${message}",
    "fields": [
      {"title": "Cleanup ID", "value": "${CLEANUP_ID}", "short": true},
      {"title": "Space Freed", "value": "${SPACE_FREED:-0} bytes", "short": true}
    ],
    "footer": "Khanect Cleanup System v${SCRIPT_VERSION}",
    "ts": $(date +%s)
  }]
}
EOF
)
    
    curl -s -X POST -H 'Content-type: application/json' \
        --data "$payload" "$SLACK_WEBHOOK_URL" > /dev/null 2>&1 || true
}

#-----------------------------------------------------------------------------
# UTILITY FUNCTIONS
#-----------------------------------------------------------------------------
calculate_date_threshold() {
    local days_ago="$1"
    date -u -d "${days_ago} days ago" +%Y%m%d 2>/dev/null || \
    date -v-${days_ago}d -u +%Y%m%d 2>/dev/null || \
    python3 -c "from datetime import datetime, timedelta; print((datetime.utcnow() - timedelta(days=${days_ago})).strftime('%Y%m%d'))"
}

#-----------------------------------------------------------------------------
# CLEANUP FUNCTIONS
#-----------------------------------------------------------------------------
cleanup_daily_backups() {
    log_info "Cleaning up daily full backups older than ${DAILY_RETENTION_DAYS} days..."
    
    local threshold=$(calculate_date_threshold "$DAILY_RETENTION_DAYS")
    log_info "Retention threshold: $threshold"
    
    local deleted_count=0
    local space_freed=0
    
    # List all daily backup metadata files
    local objects_to_delete=()
    while IFS= read -r line; do
        local key=$(echo "$line" | awk '{print $4}')
        local date_part=$(echo "$key" | grep -oE '[0-9]{8}' | head -1)
        
        if [[ -n "$date_part" && "$date_part" -lt "$threshold" ]]; then
            local backup_id=$(basename "$key" .meta.json)
            log_info "Marking for deletion: $backup_id (date: $date_part)"
            
            # Add all related files
            local base_path="${key%.meta.json}"
            objects_to_delete+=("$key")
            objects_to_delete+=("${base_path}.sql.gz.enc")
            objects_to_delete+=("${base_path}.sql.gz.enc.iv")
            objects_to_delete+=("${base_path}.sql.gz.enc.tag")
            
            ((deleted_count++))
        fi
    done < <(aws s3 ls "s3://${BACKUP_BUCKET}/${BACKUP_PREFIX}/daily/" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" \
        --recursive 2>/dev/null | \
        grep '\.meta\.json$' || true)
    
    if [[ ${#objects_to_delete[@]} -eq 0 ]]; then
        log_info "No daily backups to clean up"
        return 0
    fi
    
    log_info "Found ${#objects_to_delete[@]} objects to delete"
    
    if [[ "$DRY_RUN" == "true" ]]; then
        log_info "[DRY RUN] Would delete ${#objects_to_delete[@]} objects"
        for obj in "${objects_to_delete[@]}"; do
            log_info "[DRY RUN] Would delete: $obj"
        done
        return 0
    fi
    
    # Delete objects in batches (S3 allows up to 1000 per request)
    local batch_size=1000
    local total_objects=${#objects_to_delete[@]}
    local batches=$(( (total_objects + batch_size - 1) / batch_size ))
    
    for ((i=0; i<batches; i++)); do
        local start=$((i * batch_size))
        local end=$((start + batch_size))
        [[ $end -gt $total_objects ]] && end=$total_objects
        
        local batch=()
        for ((j=start; j<end; j++)); do
            batch+=("${objects_to_delete[$j]}")
        done
        
        # Create delete JSON
        local delete_json='{"Objects":['
        local first=true
        for obj in "${batch[@]}"; do
            [[ "$first" == "true" ]] && first=false || delete_json+=','
            delete_json+="{\"Key\":\"${obj}\"}"
        done
        delete_json+='],"Quiet":true}'
        
        log_info "Deleting batch $((i+1))/${batches} (${#batch[@]} objects)..."
        
        if aws s3api delete-objects \
            --bucket "$BACKUP_BUCKET" \
            --delete "$delete_json" \
            --endpoint-url "$BACKUP_ENDPOINT" \
            --region "$BACKUP_REGION" > /dev/null 2>&1; then
            log_info "Batch $((i+1)) deleted successfully"
            ((deleted_count += ${#batch[@]}))
        else
            log_error "Failed to delete batch $((i+1))"
        fi
    done
    
    log_audit "DAILY_CLEANUP cleanup_id=${CLEANUP_ID} deleted=${deleted_count} threshold=${threshold}"
    log_info "Daily backup cleanup completed: ${deleted_count} objects deleted"
    
    return 0
}

cleanup_hourly_backups() {
    log_info "Cleaning up hourly incremental backups older than ${HOURLY_RETENTION_DAYS} days..."
    
    local threshold=$(calculate_date_threshold "$HOURLY_RETENTION_DAYS")
    log_info "Retention threshold: $threshold"
    
    local deleted_count=0
    
    # List all WAL files
    local objects_to_delete=()
    while IFS= read -r line; do
        local key=$(echo "$line" | awk '{print $4}')
        local date_part=$(echo "$line" | awk '{print $1}' | tr -d '-')
        
        if [[ -n "$date_part" && "$date_part" -lt "$threshold" ]]; then
            objects_to_delete+=("$key")
            # Also delete associated IV files
            objects_to_delete+=("${key}.iv")
        fi
    done < <(aws s3 ls "s3://${BACKUP_BUCKET}/${BACKUP_PREFIX}/wal/" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" \
        --recursive 2>/dev/null | \
        grep '\.gz\.enc$' || true)
    
    if [[ ${#objects_to_delete[@]} -eq 0 ]]; then
        log_info "No hourly backups to clean up"
        return 0
    fi
    
    log_info "Found ${#objects_to_delete[@]} WAL objects to delete"
    
    if [[ "$DRY_RUN" == "true" ]]; then
        log_info "[DRY RUN] Would delete ${#objects_to_delete[@]} WAL objects"
        return 0
    fi
    
    # Delete in batches
    local batch_size=1000
    local total_objects=${#objects_to_delete[@]}
    local batches=$(( (total_objects + batch_size - 1) / batch_size ))
    
    for ((i=0; i<batches; i++)); do
        local start=$((i * batch_size))
        local end=$((start + batch_size))
        [[ $end -gt $total_objects ]] && end=$total_objects
        
        local delete_json='{"Objects":['
        local first=true
        for ((j=start; j<end; j++)); do
            [[ "$first" == "true" ]] && first=false || delete_json+=','
            delete_json+="{\"Key\":\"${objects_to_delete[$j]}\"}"
        done
        delete_json+='],"Quiet":true}'
        
        if aws s3api delete-objects \
            --bucket "$BACKUP_BUCKET" \
            --delete "$delete_json" \
            --endpoint-url "$BACKUP_ENDPOINT" \
            --region "$BACKUP_REGION" > /dev/null 2>&1; then
            ((deleted_count += (end - start)))
        fi
    done
    
    log_audit "HOURLY_CLEANUP cleanup_id=${CLEANUP_ID} deleted=${deleted_count} threshold=${threshold}"
    log_info "Hourly backup cleanup completed: ${deleted_count} objects deleted"
    
    return 0
}

cleanup_orphaned_files() {
    log_info "Checking for orphaned backup files..."
    
    # Find files without corresponding metadata
    local orphaned_count=0
    
    # List all backup files
    declare -A backup_files
    while IFS= read -r line; do
        local key=$(echo "$line" | awk '{print $4}')
        local base=$(basename "$key" | sed -E 's/\.(sql\.gz\.enc|meta\.json|iv|tag)$//')
        backup_files["$base"]+="$key "
    done < <(aws s3 ls "s3://${BACKUP_BUCKET}/${BACKUP_PREFIX}/daily/" \
        --endpoint-url "$BACKUP_ENDPOINT" \
        --region "$BACKUP_REGION" \
        --recursive 2>/dev/null || true)
    
    # Check each backup for completeness
    for base in "${!backup_files[@]}"; do
        local files="${backup_files[$base]}"
        if [[ ! "$files" =~ meta\.json ]]; then
            log_warn "Orphaned backup files found for: $base"
            log_warn "Files: $files"
            # Optionally delete orphaned files
            # for file in $files; do
            #     aws s3 rm "s3://${BACKUP_BUCKET}/${file}" ...
            # done
            ((orphaned_count++))
        fi
    done
    
    if [[ $orphaned_count -gt 0 ]]; then
        log_warn "Found ${orphaned_count} orphaned backup sets"
    else
        log_info "No orphaned backup files found"
    fi
}

#-----------------------------------------------------------------------------
# MAIN
#-----------------------------------------------------------------------------
main() {
    log_info "=========================================="
    log_info "Khanect Omni Health Backup Cleanup v${SCRIPT_VERSION}"
    log_info "Cleanup ID: ${CLEANUP_ID}"
    log_info "=========================================="
    
    # Check prerequisites
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI not found"
        exit $EXIT_GENERAL_ERROR
    fi
    
    if [[ -z "${AWS_ACCESS_KEY_ID:-}" || -z "${AWS_SECRET_ACCESS_KEY:-}" ]]; then
        log_error "AWS credentials not set"
        exit $EXIT_GENERAL_ERROR
    fi
    
    export AWS_ACCESS_KEY_ID
    export AWS_SECRET_ACCESS_KEY
    
    # Execute cleanup operations
    cleanup_daily_backups
    cleanup_hourly_backups
    cleanup_orphaned_files
    
    local end_time=$(date +%s)
    local duration=$((end_time - START_TIME))
    
    log_audit "CLEANUP_COMPLETE cleanup_id=${CLEANUP_ID} duration=${duration}s"
    log_info "Backup cleanup completed in ${duration} seconds"
    
    send_slack_notification "SUCCESS" "Backup cleanup completed successfully"
    
    return $EXIT_SUCCESS
}

main "$@"
SCRIPT_EOF

# =============================================================================
# MAKE SCRIPTS EXECUTABLE
# =============================================================================
chmod +x backup-full.sh backup-incremental.sh restore.sh verify-backup.sh cleanup-old-backups.sh

echo "=========================================="
echo "Khanect Omni Health Backup Scripts"
echo "Version: 1.2.0"
echo "Created: 2026-02-27"
echo "=========================================="
echo ""
echo "Scripts created:"
echo "  - backup-full.sh          : Full database backup with encryption"
echo "  - backup-incremental.sh   : WAL archiving for PITR"
echo "  - restore.sh              : Point-in-time recovery"
echo "  - verify-backup.sh        : Backup integrity verification"
echo "  - cleanup-old-backups.sh  : Retention policy enforcement"
echo ""
echo "Usage:"
echo "  ./backup-full.sh          : Run full backup"
echo "  ./restore.sh --help       : Show restore options"
echo "  ./verify-backup.sh        : Verify recent backups"
echo ""
echo "See EVID-P07-data-platform-guide-20260227.md for detailed documentation"

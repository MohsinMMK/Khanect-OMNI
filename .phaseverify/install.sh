#!/bin/bash
# Phase Verification Skill Installer

set -e

echo "📦 Phase Verification Skill Installer"
echo "======================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .phaseverify already exists
if [ -d ".phaseverify" ]; then
    echo -e "${YELLOW}⚠️  .phaseverify/ already exists!${NC}"
    read -p "Overwrite? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Installation cancelled."
        exit 1
    fi
    rm -rf .phaseverify
fi

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Copy files
echo "📁 Copying files..."
cp -r "$SCRIPT_DIR/.phaseverify" .

# Remove installer script from copied folder
rm -f .phaseverify/install.sh

echo -e "${GREEN}✅ Installed successfully!${NC}"
echo ""
echo "Next steps:"
echo "1. Edit .phaseverify/INDEX.md with your phases"
echo "2. Customize phase files:"
echo "   - .phaseverify/phases-foundation/*.md"
echo "   - .phaseverify/phases-active/*.md"
echo "3. Start verifying!"
echo ""
echo "Read .phaseverify/README.md for setup and usage."

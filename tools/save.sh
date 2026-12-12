#!/bin/bash
# usage: save.sh <blob-id-fragment> <name> ...
T=/tmp/claude-tool-results/cfa8f2f5-72a6-5038-965c-8459dcb387b2
while [ $# -gt 1 ]; do cp $T/mcp-Figma-blob-*$1*.png img/$2.png || echo "MISSING $1"; shift 2; done

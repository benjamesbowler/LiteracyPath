#!/usr/bin/env bash
# The complete unit suite creates sine waves and MP3s in addition to decoding
# reviewed recordings. Keep the lighter profile available for decode-only jobs.
set -euo pipefail

sudo apt-get update
sudo apt-get install --yes --no-install-recommends pkg-config libmp3lame-dev
LP_VERIFICATION_FFMPEG_FULL_UNIT=1 bash tools/installVerificationFfmpeg.sh

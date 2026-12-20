#!/usr/bin/env python3
"""Report the application payload added by the Swift package."""
import argparse
from pathlib import Path
import zipfile
import tempfile


def sizes(bundle):
    files = [file for file in bundle.rglob('*') if file.is_file()]
    raw = sum(file.stat().st_size for file in files)
    with tempfile.TemporaryDirectory() as directory:
        archive = Path(directory) / 'bundle.zip'
        with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as output:
            for file in files:
                output.write(file, file.relative_to(bundle))
        return raw, archive.stat().st_size


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('baseline', type=Path)
parser.add_argument('with_icons', type=Path)
args = parser.parse_args()
for bundle in (args.baseline, args.with_icons):
    if not bundle.is_dir():
        parser.error(f'Missing app bundle: {bundle}')
baseline = sizes(args.baseline)
icons = sizes(args.with_icons)
print(f'FOS_BUNDLE baseline_bytes={baseline[0]} with_icons_bytes={icons[0]} added_bytes={icons[0] - baseline[0]} baseline_zip_bytes={baseline[1]} with_icons_zip_bytes={icons[1]} added_zip_bytes={icons[1] - baseline[1]}')

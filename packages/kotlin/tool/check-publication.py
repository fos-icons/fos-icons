#!/usr/bin/env python3
"""Audit the staged Maven publications before anyone uploads them to Maven Central.

Run after `./gradlew publishAllPublicationsToLocalBuildRepository`. For every
publication in build/repository it checks what Maven Central requires (a POM
with name, description, URL, MIT license, developers and SCM; sources and
javadoc jars) and what PACKAGING.md requires (only Regular and Filled artwork
and the MIT license). With --signed, the check before an upload, it also requires
all five publications and a .asc signature for every file.
"""
import argparse
import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

GROUP = Path('com/fosicons')
ARTIFACT = 'fos-icons-compose'
RELEASE_MODULES = [ARTIFACT + suffix for suffix in (
    '', '-android', '-desktop', '-iosarm64', '-iossimulatorarm64')]
PREMIUM = re.compile(r'duocolor|duotone|shaded|animated', re.IGNORECASE)
STYLE_DIR = re.compile(r'composeResources/[^/]+/files/([^/]+)/')
ALLOWED_STYLES = {'regular', 'filled'}
POM = '{http://maven.apache.org/POM/4.0.0}'
CHECKSUMS = ('.md5', '.sha1', '.sha256', '.sha512', '.asc')


def text(pom, path):
    node = pom.find('/'.join(POM + part for part in path.split('/')))
    return (node.text or '').strip() if node is not None else ''


def audit_pom(path, problems):
    pom = ET.parse(path).getroot()
    for field in ('name', 'description', 'url', 'licenses/license/name', 'licenses/license/url',
                  'developers/developer/name', 'scm/url', 'scm/connection'):
        if not text(pom, field):
            problems.append(f'{path.name}: missing <{field}>')
    if text(pom, 'licenses/license/name') not in ('', 'MIT'):
        problems.append(f'{path.name}: license is not MIT')


def audit_jar(path, problems):
    styles = set()
    with zipfile.ZipFile(path) as jar:
        for name in jar.namelist():
            if PREMIUM.search(name):
                problems.append(f'{path.name}: premium path {name}')
            match = STYLE_DIR.search(name)
            if match:
                styles.add(match.group(1))
            if name.endswith('/files/LICENSE') and b'MIT License' not in jar.read(name):
                problems.append(f'{path.name}: bundled LICENSE is not the MIT license')
    extra = styles - ALLOWED_STYLES
    if extra:
        problems.append(f'{path.name}: styles other than Regular and Filled: {", ".join(sorted(extra))}')
    return styles


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repository', type=Path, default=Path(__file__).resolve().parent.parent / 'build/repository')
    parser.add_argument('--version', required=True)
    parser.add_argument('--signed', action='store_true', help='require every publication and a .asc signature for every file')
    args = parser.parse_args()

    root = args.repository / GROUP
    modules = sorted(path.name for path in root.glob(f'{ARTIFACT}*') if path.is_dir()) if root.is_dir() else []
    if ARTIFACT not in modules:
        sys.exit(f'No {ARTIFACT} publication in {root}. Run publishAllPublicationsToLocalBuildRepository first.')

    problems, styles = [], set()
    if args.signed:
        problems += [f'{module}: publication is missing' for module in RELEASE_MODULES if module not in modules]
    for module in modules:
        folder = root / module / args.version
        if not folder.is_dir():
            problems.append(f'{module}: no {args.version} folder')
            continue
        files = [path for path in folder.iterdir() if not path.name.endswith(CHECKSUMS)]
        names = {path.name for path in files}
        base = f'{module}-{args.version}'
        for required in (f'{base}.pom', f'{base}-sources.jar', f'{base}-javadoc.jar'):
            if required not in names:
                problems.append(f'{module}: missing {required}')
        if f'{base}.pom' in names:
            audit_pom(folder / f'{base}.pom', problems)
        for path in files:
            if PREMIUM.search(path.name):
                problems.append(f'{module}: premium file name {path.name}')
            if path.suffix in ('.jar', '.aar', '.klib'):
                found = audit_jar(path, problems)
                styles |= found
                # The Android plugin leaves resources out unless told otherwise.
                if path.suffix == '.aar' and found != ALLOWED_STYLES:
                    problems.append(f'{module}: {path.name} is missing artwork')
            if args.signed and not (folder / f'{path.name}.asc').exists():
                problems.append(f'{module}: {path.name} is not signed')

    if styles != ALLOWED_STYLES:
        problems.append(f'Artwork styles found: {", ".join(sorted(styles)) or "none"}; expected filled, regular')
    for problem in problems:
        print(f'✗ {problem}')
    if problems:
        sys.exit(f'{len(problems)} problem(s) in the staged publications. Do not publish.')
    print(f'✓ {len(modules)} publication(s) of {ARTIFACT} {args.version}: '
          f'POMs complete, sources and javadoc jars present, only Regular and Filled, MIT'
          + (', all files signed' if args.signed else ''))
    for module in modules:
        print(f'  com.fosicons:{module}:{args.version}')


if __name__ == '__main__':
    main()

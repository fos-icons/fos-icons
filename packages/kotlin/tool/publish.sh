#!/bin/zsh
# Builds, signs, audits and uploads fos-icons-compose to the Central Portal.
# Usage: KEY_ID=<signing key id> packages/kotlin/tool/publish.sh
#        Add CHECK_ONLY=1 to stop before the upload.
# Uploading does not publish; that is a separate step on the Deployments page.
# The key and passphrase stay in memory and are never written to disk (a zsh
# here-string would use a temporary file, so the passphrase goes through a pipe).
set -e
cd "${0:A:h}/.."
VERSION=$(sed -n 's/^version = "\(.*\)"/\1/p' build.gradle.kts)
: ${KEY_ID:?Set KEY_ID to the signing key (gpg --list-secret-keys --keyid-format long)}

if [[ "$(git describe --tags --exact-match 2>/dev/null)" != "v$VERSION" || -n "$(git status --porcelain)" ]]; then
  echo "Stopped: this is not a clean v$VERSION checkout."; exit 1
fi

read -rs "PASS?Signing key passphrase: "; echo
KEY="$(gpg --batch --pinentry-mode loopback --passphrase-fd 3 --armor --export-secret-keys "$KEY_ID" 3< <(print -r -- "$PASS"))" || true
if [[ "$KEY" != *"BEGIN PGP PRIVATE KEY BLOCK"* ]]; then
  echo "Stopped: could not load the key. Check KEY_ID and the passphrase."; exit 1
fi
export ORG_GRADLE_PROJECT_signingInMemoryKey="$KEY" ORG_GRADLE_PROJECT_signingInMemoryKeyPassword="$PASS"

rm -rf build/repository
./gradlew --no-daemon publishAllPublicationsToLocalBuildRepository --console=plain -q
python3 tool/check-publication.py --version "$VERSION" --signed
if [[ -n "$CHECK_ONLY" ]]; then echo "Checked; nothing uploaded."; exit 0; fi

./gradlew --no-daemon publishToMavenCentral --console=plain
echo "Uploaded, not published yet: https://central.sonatype.com/publishing/deployments"

#!/usr/bin/env bash
# Restore the verified eight-player index.html on the existing feature branch.
# Creates a local commit only; this script never pushes or changes remote refs.
set -euo pipefail

fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
repo=$(git rev-parse --show-toplevel 2>/dev/null) || fail 'Run inside a Git checkout.'
cd "$repo"
[[ -f index.html ]] || fail 'index.html is missing.'

want_repo='https://github.com/ErikSkroblien/Bibelspiel'
remote=$(git config --get remote.origin.url 2>/dev/null) || fail 'No origin remote.'
case "$remote" in
  git@github.com:*) remote="https://github.com/${remote#git@github.com:}" ;;
  ssh://git@github.com/*) remote="https://github.com/${remote#ssh://git@github.com/}" ;;
esac
remote=${remote%.git}; remote=${remote%/}
[[ "$remote" == "$want_repo" ]] || fail "Unexpected origin: $remote"
branch=$(git symbolic-ref --quiet --short HEAD) || fail 'Detached HEAD; check out feat/support-eight-players.'
[[ "$branch" == 'feat/support-eight-players' ]] || fail "Wrong branch: $branch"

TARGET='8e9212bfafd0e54834019543215a0b0cea16dfd8'
BASE='1cc4519eb9e0af2f575b0e47b5be9254510d2a7a'
current=$(git hash-object -- index.html)
# Read-only fetch; require branch parity before changing anything.
git fetch --quiet --no-tags origin +refs/heads/main:refs/remotes/origin/main +refs/heads/feat/support-eight-players:refs/remotes/origin/feat/support-eight-players || fail 'Could not fetch expected remote branches.'
if [[ "$current" == "$TARGET" ]]; then
  [[ "$(git rev-parse HEAD:index.html)" == "$TARGET" ]] || fail 'index.html has uncommitted edits; no changes made.'
  printf 'Already repaired: index.html matches %s (no changes made).\n' "$TARGET"
  exit 0
fi
[[ "$(git rev-parse HEAD)" == "$(git rev-parse refs/remotes/origin/feat/support-eight-players)" ]] || fail 'Local feature branch differs from origin; reconcile it first.'
case "$current" in
  "$BASE"|937d25b42e2e346f4d467cd74f1bddc8b5bd3599|152f4ca74791d66407ead9a8dacd9a08f4f9482f|a763df2632be4bb6d3421ea36afe7488038c5ba8) ;;
  *) fail "Refusing unexpected index.html blob $current; no files changed." ;;
esac
# Permit only index.html itself to be modified (and only recognized hashes above).
git diff --quiet -- . ':(exclude)index.html' || fail 'Other tracked files have unstaged changes.'
git diff --cached --quiet -- . ':(exclude)index.html' || fail 'Other tracked files have staged changes.'
[[ -z "$(git ls-files --others --exclude-standard)" ]] || fail 'Untracked files exist; clean them up first.'
[[ "$(git rev-parse :index.html)" == "$(git rev-parse HEAD:index.html)" ]] || fail 'index.html has staged changes; unstage them first.'
[[ "$(git rev-parse "refs/remotes/origin/main:index.html")" == "$BASE" ]] || fail 'origin/main index.html is not the verified patch base.'
if [[ -z "$(git config user.name)" || -z "$(git config user.email)" ]]; then
  fail 'Set git user.name and user.email before running; no files changed.'
fi

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
patch_file="$work/patch"
base64 -d <<'PATCH_GZIP_B64' | gzip -dc >"$patch_file"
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 WJTipseDsUFdohUGdJYRZvx/eKCR8f5SAAA=
PATCH_GZIP_B64
# Apply in a temporary work directory; do not touch checkout until verified.
git show refs/remotes/origin/main:index.html > "$work/index.html"
(cd "$work" && git apply --check "$patch_file" && git apply "$patch_file") || fail 'Embedded patch does not apply to verified main; stopping.'
[[ "$(git hash-object -- "$work/index.html")" == "$TARGET" ]] || fail 'Temporary patch result blob mismatch.'
cp "$work/index.html" index.html
git add -- index.html
git commit -m 'Restore eight-player support'
[[ "$(git rev-parse HEAD:index.html)" == "$TARGET" ]] || fail 'Committed blob verification failed.'
printf 'Repair committed locally on %s. index.html=%s. Nothing was pushed.\n' "$branch" "$TARGET"


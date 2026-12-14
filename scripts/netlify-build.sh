#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
work_dir=$(mktemp -d)
server_pid=
cleanup() {
  if [[ -n "$server_pid" ]]; then
    kill "$server_pid" 2>/dev/null || true
    wait "$server_pid" 2>/dev/null || true
  fi
  rm -rf -- "$work_dir"
}
trap cleanup EXIT

if ! command -v mvn >/dev/null; then
  maven_version=3.9.12
  archive="$work_dir/apache-maven.tar.gz"
  checksum=0a1be79f02466533fc1a80abbef8796e4f737c46c6574ede5658b110899942a94db634477dfd3745501c80aef9aac0d4f841d38574373f7e2d24cce89d694f70
  curl --fail --silent --show-error --location --retry 3 --max-time 120 \
    "https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/$maven_version/apache-maven-$maven_version-bin.tar.gz" \
    --output "$archive"
  printf '%s  %s\n' "$checksum" "$archive" | sha512sum --check
  tar -xzf "$archive" -C "$work_dir"
  export PATH="$work_dir/apache-maven-$maven_version/bin:$PATH"
fi

mkdir "$work_dir/project" "$work_dir/site"
cp -R pom.xml src "$work_dir/project/"
mvn --batch-mode --no-transfer-progress -f "$work_dir/project/pom.xml" package

java -jar "$work_dir"/project/target/*.jar --server.address=127.0.0.1 --server.port=0 \
  --spring.output.ansi.enabled=never >"$work_dir/spring.log" 2>&1 &
server_pid=$!

port=
for ((attempt = 0; attempt < 60; attempt++)); do
  port=$(sed -nE 's/.*Tomcat started on port ([0-9]+).*/\1/p' "$work_dir/spring.log")
  if [[ -n "$port" ]] || ! kill -0 "$server_pid" 2>/dev/null; then
    break
  fi
  sleep 1
done

if [[ -z "$port" ]] || ! curl --fail --silent --show-error --noproxy '*' --max-time 15 \
  "http://127.0.0.1:$port/" --output "$work_dir/site/index.html"; then
  cat "$work_dir/spring.log" >&2
  printf 'Could not render the portfolio homepage.\n' >&2
  exit 1
fi

cp -R src/main/resources/static/. "$work_dir/site/"
cp src/main/resources/templates/error/404.html "$work_dir/site/404.html"
rm -rf -- dist
mv -- "$work_dir/site" dist

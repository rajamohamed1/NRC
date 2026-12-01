#!/usr/bin/env bash
#
# Run after `blade gw deploy` on this CET, once the DGE_CMS_NEWS and
# DGE_CMS_GENERIC_CONTENT object definitions are published. Creates the CMS
# Space, connects it to the DGE site, and seeds sample entries. Idempotent:
# safe to re-run after every redeploy (except the seed step, see below).
#
# Workflow linking for DGE_CMS_NEWS / DGE_CMS_GENERIC_CONTENT now happens in
# client-extensions/dge-batch-workflows/deploy.sh, which must run before (or
# any time after) this script -- the two are independent of each other.
#
# The AssetLibrary (Space) POST body below is not verified against this
# pack's rule cards -- check it against GET /o/headless-asset-library/v1.0/openapi.json
# before relying on it, and fall back to Control Panel -> Content & Data ->
# Spaces -> New Space if it 400s.

set -o errexit
set -o nounset
set -o pipefail

PORT="${PORT:-8090}"
AUTH="${AUTH:-test@liferay.com:test}"
BASE="http://localhost:${PORT}"
SPACE_ERC="DGE_CMS_SPACE"
SITE_ERC="dge"

echo "== 1. Create or find the CMS Space =="

SPACE_JSON=$(curl \
	--silent \
	--url "${BASE}/o/headless-asset-library/v1.0/asset-libraries/by-external-reference-code/${SPACE_ERC}" \
	--user "${AUTH}")

if echo "${SPACE_JSON}" | grep -q '"externalReferenceCode"'; then
	echo "Space already exists."
else
	echo "Creating Space..."
	curl \
		--data '{
			"externalReferenceCode": "'"${SPACE_ERC}"'",
			"name": "DGE CMS",
			"type": "Space"
		}' \
		--header "Content-Type: application/json" \
		--request POST \
		--silent \
		--url "${BASE}/o/headless-asset-library/v1.0/asset-libraries" \
		--user "${AUTH}"
	echo
fi

echo "== 2. Connect the Space to the DGE site =="

curl \
	--request PUT \
	--silent \
	--url "${BASE}/o/headless-asset-library/v1.0/asset-libraries/by-external-reference-code/${SPACE_ERC}/connected-sites/${SITE_ERC}" \
	--user "${AUTH}"
echo

echo "== 3. Seed sample entries =="
#
# The depot-scoped collection path is /o/c/<plural>/scopes/{assetLibraryKey},
# where the key is the Space's group ID or NAME (not its ERC) -- there is no
# documented by-external-reference-code form for the scope segment itself.
# This is a plain POST (create), not an upsert: re-running this script after
# the entries already exist will create duplicates. Delete them first via
# Control Panel -> Content & Data -> Spaces -> DGE CMS if you need to re-seed.

SPACE_GROUP_ID=$(echo "${SPACE_JSON}" | jq --raw-output '.id // empty')
if [ -z "${SPACE_GROUP_ID}" ]; then
	SPACE_GROUP_ID=$(curl \
		--silent \
		--url "${BASE}/o/headless-asset-library/v1.0/asset-libraries/by-external-reference-code/${SPACE_ERC}" \
		--user "${AUTH}" \
		| jq --raw-output '.id')
fi

curl \
	--data '{
		"body": "<p>All employees are invited to the Q1 town hall on December 10th.</p>",
		"externalReferenceCode": "DGE_NEWS_001",
		"headline": "Company Town Hall Recap",
		"publishDate": "2026-11-20T00:00:00Z",
		"summary": "Highlights from last week'"'"'s all-hands meeting."
	}' \
	--header "Content-Type: application/json" \
	--request POST \
	--silent \
	--url "${BASE}/o/c/dgenewsarticles/scopes/${SPACE_GROUP_ID}" \
	--user "${AUTH}"
echo

curl \
	--data '{
		"body": "<p>Our benefits guide covers health, dental, and vision coverage for all full-time employees.</p>",
		"externalReferenceCode": "DGE_GC_001",
		"title": "Employee Benefits Guide"
	}' \
	--header "Content-Type: application/json" \
	--request POST \
	--silent \
	--url "${BASE}/o/c/dgegenericcontentitems/scopes/${SPACE_GROUP_ID}" \
	--user "${AUTH}"
echo

echo "Done. Verify with:"
echo "  curl -s -u ${AUTH} '${BASE}/o/c/dgenewsarticles/scopes/${SPACE_GROUP_ID}' | jq '.totalCount'"

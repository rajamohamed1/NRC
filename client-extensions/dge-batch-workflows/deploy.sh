#!/usr/bin/env bash
#
# Run after `blade gw deploy` on this CET. Both the two roles
# (DGE_Content_Reviewer, DGE_Content_Approver) and the "DGE Content Review
# and Approve" Kaleo workflow definition are imported by the batch entry
# itself (batch/01-roles.batch-engine-data.json,
# batch/02-workflow-definition.batch-engine-data.json) -- this script only
# verifies the result over REST. It does not deploy anything.
#
# This script does NOT link the definition to any object -- no target
# object was named when this CET was built. To link it later, once an
# object definition exists:
#
#   1. Read the object definition's `className` (NOT `name` -- it's a
#      generated code like "ObjectDefinition#A1J1", not the numeric id):
#        GET /o/object-admin/v1.0/object-definitions/by-external-reference-code/<erc>
#
#   2. POST the link, using the workflow definition id this script prints,
#      and groupId 0 for an object scoped at the company level:
#
#        curl \
#            --data '{
#                "className": "<object definition className>",
#                "groupId": 0,
#                "workflowDefinitionName": "DGE Content Review and Approve"
#            }' \
#            --header "Content-Type: application/json" \
#            --request POST \
#            --url "http://localhost:${PORT}/o/headless-admin-workflow/v1.0/workflow-definitions/<id>/workflow-definition-links" \
#            --user "test@liferay.com:test"
#
# See .claude/skills/manage-object-logic/SKILL.md -> "Approval Workflow" for
# the full recipe, including two traps that apply directly to this
# definition's "update" task (assigned to <user/>, the entry's creator):
#
#   - A Guest/anonymous submitter has no account to act on "update" with --
#     never link this workflow to an object that Guest submits to.
#   - A guest's entry starts no workflow instance at all, silently, even if
#     linked -- the entry just stays "pending" forever with no task.

set -o errexit
set -o nounset
set -o pipefail

PORT="${PORT:-8080}"
AUTH="${AUTH:-test@liferay.com:test}"
BASE="http://localhost:${PORT}"
WORKFLOW_NAME="DGE Content Review and Approve"

echo "== 1. Confirm the two roles imported by the batch entry =="

curl \
	--silent \
	--url "${BASE}/o/headless-admin-user/v1.0/roles?pageSize=100" \
	--user "${AUTH}" \
	| jq '[.items[] | select(.name == "DGE_Content_Reviewer" or .name == "DGE_Content_Approver") | {id, name, roleType, externalReferenceCode}]'

echo "== 2. Confirm the workflow definition imported by the batch entry =="

RESPONSE=$(curl \
	--silent \
	--url "${BASE}/o/headless-admin-workflow/v1.0/workflow-definitions?filter=name+eq+'${WORKFLOW_NAME// /%20}'" \
	--user "${AUTH}")

echo "${RESPONSE}" | jq '[.items[] | {id, name, active, version}]'

WORKFLOW_ID=$(echo "${RESPONSE}" | jq --raw-output '.items[0].id // empty')

if [ -z "${WORKFLOW_ID}" ]; then
	echo "Workflow definition not found -- check the batch import task's log / executeStatus." >&2
	exit 1
fi

echo "Found. Workflow definition id: ${WORKFLOW_ID}, nodes:"

curl \
	--silent \
	--url "${BASE}/o/headless-admin-workflow/v1.0/workflow-definitions/${WORKFLOW_ID}" \
	--user "${AUTH}" \
	| jq '.nodes, .transitions'

echo "Not linked to any object yet -- see the header of this script for the link step."

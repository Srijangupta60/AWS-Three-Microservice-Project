
#!/usr/bin/env bash
set -Eeuo pipefail

# ==================================================
# MEDICAP - Infrastructure ARN Configuration
# ==================================================

# 1. Locate project directories
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel)"
TERRAFORM_DIR="$REPO_ROOT/terraform"
OVERLAYS_DIR="$REPO_ROOT/kubernetes/overlays"

# 2. Read Terraform outputs
get_output() {
    local value

    value="$(terraform -chdir="$TERRAFORM_DIR" output -raw "$1")"

    if [[ -z "$value" ]]; then
        echo "ERROR: Terraform output '$1' is empty." >&2
        exit 1
    fi

    printf '%s' "$value"
}

echo "============================================"
echo " MEDICAP INFRASTRUCTURE ARN CONFIGURATION"
echo "============================================"

echo
echo "Retrieving Terraform outputs..."

AUTH_ROLE_ARN="$(get_output auth_service_role_arn)"
MEDICINE_ROLE_ARN="$(get_output medicine_service_role_arn)"
PAYMENT_ROLE_ARN="$(get_output payment_service_role_arn)"
ALB_ROLE_ARN="$(get_output alb_controller_role_arn)"
GITHUB_ROLE_ARN="$(get_output github_actions_role_arn)"
OIDC_PROVIDER_ARN="$(get_output eks_oidc_provider_arn)"

# 3. Validate all six outputs
for arn in "$AUTH_ROLE_ARN" "$MEDICINE_ROLE_ARN" \
           "$PAYMENT_ROLE_ARN" "$ALB_ROLE_ARN" "$GITHUB_ROLE_ARN"; do
    [[ "$arn" =~ ^arn:aws:iam::[0-9]{12}:role/.+ ]] || {
        echo "ERROR: Invalid IAM role ARN: $arn" >&2
        exit 1
    }
done

[[ "$OIDC_PROVIDER_ARN" =~ ^arn:aws:iam::[0-9]{12}:oidc-provider/.+ ]] || {
    echo "ERROR: Invalid EKS OIDC provider ARN." >&2
    exit 1
}

echo "All six Terraform outputs retrieved and validated."

# ==================================================
# 4. Kubernetes ServiceAccount comparison
# ==================================================

export OVERLAYS_DIR
export AUTH_ROLE_ARN
export MEDICINE_ROLE_ARN
export PAYMENT_ROLE_ARN

python3 <<'PYTHON'
import os
import re
import sys
from pathlib import Path

overlays = Path(os.environ["OVERLAYS_DIR"])

roles = {
    "auth-service-sa": os.environ["AUTH_ROLE_ARN"],
    "medicine-service-sa": os.environ["MEDICINE_ROLE_ARN"],
    "payment-service-sa": os.environ["PAYMENT_ROLE_ARN"],
}

changes = []
updated_files = []

def clean_value(value):
    value = value.strip()

    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        value = value[1:-1]

    return value

for environment in ("dev", "qe", "prod"):

    path = overlays / environment / "serviceaccounts.yaml"

    if not path.is_file():
        sys.exit(f"ERROR: Missing file: {path}")

    content = path.read_text()
    documents = re.split(r"(?m)(^---\s*$)", content)

    found_accounts = set()

    for index, document in enumerate(documents):

        for service_account, new_arn in roles.items():

            name_pattern = (
                rf"(?m)^  name:\s*{re.escape(service_account)}\s*$"
            )

            if not re.search(name_pattern, document):
                continue

            if service_account in found_accounts:
                sys.exit(
                    f"ERROR: Duplicate ServiceAccount {service_account} "
                    f"in {path}"
                )

            found_accounts.add(service_account)

            annotation_pattern = (
                r'(?m)^    eks\.amazonaws\.com/role-arn:\s*(.*?)\s*$'
            )

            matches = list(re.finditer(annotation_pattern, document))

            if len(matches) > 1:
                sys.exit(
                    f"ERROR: Multiple role annotations for "
                    f"{service_account} in {path}"
                )

            if matches:
                old_arn = clean_value(matches[0].group(1))
            else:
                old_arn = None

            if old_arn == new_arn:
                print(
                    f"[UNCHANGED] {environment}/{service_account}"
                )
                continue

            if old_arn is None:
                print(
                    f"[MISSING] {environment}/{service_account}"
                )
                display_old = "<not configured>"
                replacement = (
                    f'    eks.amazonaws.com/role-arn: "{new_arn}"'
                )

                annotations_pattern = r"(?m)^  annotations:\s*$"
                annotations = list(
                    re.finditer(annotations_pattern, document)
                )

                if len(annotations) > 1:
                    sys.exit(
                        f"ERROR: Multiple annotations blocks for "
                        f"{service_account} in {path}"
                    )

                if annotations:
                    position = annotations[0].end()
                    document = (
                        document[:position]
                        + "\n"
                        + replacement
                        + document[position:]
                    )
                else:
                    name_match = re.search(name_pattern, document)
                    position = name_match.end()

                    document = (
                        document[:position]
                        + "\n  annotations:\n"
                        + replacement
                        + document[position:]
                    )

            else:
                print(
                    f"[DIFFERENT] {environment}/{service_account}"
                )
                display_old = old_arn
                document = re.sub(
                    annotation_pattern,
                    lambda _: (
                        f'    eks.amazonaws.com/role-arn: "{new_arn}"'
                    ),
                    document,
                    count=1,
                )

            changes.append({
                "environment": environment,
                "service": service_account,
                "old": display_old,
                "new": new_arn,
                "path": path,
            })

            documents[index] = document

    if found_accounts != set(roles):
        missing = set(roles) - found_accounts
        sys.exit(
            f"ERROR: Missing ServiceAccounts in {path}: "
            f"{', '.join(sorted(missing))}"
        )

    updated_files.append((path, "".join(documents)))

# Preview all changes before writing any Kubernetes file.
print("\n============================================")
print(" KUBERNETES CHANGE SUMMARY")
print("============================================")

if not changes:
    print("All nine ServiceAccount ARNs already match.")
else:
    for change in changes:
        print(f"\nEnvironment: {change['environment']}")
        print(f"ServiceAccount: {change['service']}")
        print(f"Current: {change['old']}")
        print(f"New:     {change['new']}")

    print(f"\nTotal references requiring changes: {len(changes)}")

    answer = input(
        "\nApply all Kubernetes changes? [y/N]: "
    ).strip().lower()

    if answer in ("y", "yes"):
        for path, updated_content in updated_files:
            path.write_text(updated_content)

        print(f"\nUpdated {len(changes)} Kubernetes references.")
    else:
        print("\nKubernetes changes skipped.")
        print("Existing configuration preserved.")

PYTHON

# ==================================================
# 5. ALB Controller and OIDC output information
# ==================================================

echo
echo "============================================"
echo " TERRAFORM-MANAGED REFERENCES"
echo "============================================"

echo "ALB Controller role ARN:"
echo "$ALB_ROLE_ARN"

echo
echo "EKS OIDC provider ARN:"
echo "$OIDC_PROVIDER_ARN"

echo
echo "These values are already passed through Terraform."
echo "No manual Kubernetes file update is required."

# ==================================================
# 6. GitHub repository variable comparison
# ==================================================

echo
echo "============================================"
echo " GITHUB ACTIONS ROLE CONFIGURATION"
echo "============================================"

if command -v gh >/dev/null 2>&1 &&
   gh auth status >/dev/null 2>&1; then

    REPO_SLUG="$(
        cd "$REPO_ROOT" &&
        gh repo view --json nameWithOwner -q .nameWithOwner
    )"

    CURRENT_GITHUB_ARN="$(
        gh variable get AWS_ROLE_ARN \
            --repo "$REPO_SLUG" 2>/dev/null || true
    )"

    if [[ "$CURRENT_GITHUB_ARN" == "$GITHUB_ROLE_ARN" ]]; then

        echo "[UNCHANGED] GitHub variable AWS_ROLE_ARN"
        echo "Current value already matches Terraform output."

    else

        if [[ -z "$CURRENT_GITHUB_ARN" ]]; then
            echo "[MISSING] GitHub variable AWS_ROLE_ARN"
            DISPLAY_CURRENT="<not configured>"
        else
            echo "[DIFFERENT] GitHub variable AWS_ROLE_ARN"
            DISPLAY_CURRENT="$CURRENT_GITHUB_ARN"
        fi

        echo
        echo "Current: $DISPLAY_CURRENT"
        echo "New:     $GITHUB_ROLE_ARN"

        read -r -p "Create/update GitHub variable? [y/N]: " answer

        if [[ "$answer" == "y" || "$answer" == "Y" ||
              "$answer" == "yes" || "$answer" == "YES" ]]; then

            gh variable set AWS_ROLE_ARN \
                --repo "$REPO_SLUG" \
                --body "$GITHUB_ROLE_ARN"

            echo "GitHub variable updated successfully."
        else
            echo "GitHub variable update skipped."
        fi
    fi

else
    echo "GitHub CLI missing or not authenticated."
    echo "GitHub variable was not changed."
    echo
    echo "Configure this repository variable manually if needed:"
    echo "Name:  AWS_ROLE_ARN"
    echo "Value: $GITHUB_ROLE_ARN"
fi

# ==================================================
# 7. Completion
# ==================================================

echo
echo "============================================"
echo " ARN CONFIGURATION CHECK COMPLETED"
echo "============================================"

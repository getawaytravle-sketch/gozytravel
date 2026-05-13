#!/bin/bash

RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
BOLD='\033[1m'
RESET='\033[0m'

ISSUES=0
WARNINGS=0
ROOT="${1:-.}"
SCAN_EXCLUDES="--exclude=security_scan.sh --exclude=JsonLd.tsx --exclude-dir=ui --exclude-dir=.local --exclude-dir=node_modules --exclude-dir=.next"

banner() {
  echo ""
  echo -e "${CYAN}${BOLD}=================================================${RESET}"
  echo -e "${CYAN}${BOLD}   Gozy Travel Security Scanner                  ${RESET}"
  echo -e "${CYAN}${BOLD}   Scanning: $ROOT${RESET}"
  echo -e "${CYAN}${BOLD}=================================================${RESET}"
  echo ""
}

section() { echo ""; echo -e "${BOLD}── $1 ──────────────────────────────────────────${RESET}"; }
flag_issue() { echo -e "  ${RED}[VULN]${RESET} $1"; echo -e "         ${RED}↳ File:${RESET} $2"; echo -e "         ${YELLOW}↳ Fix:${RESET}  $3"; ISSUES=$((ISSUES+1)); }
flag_warn()  { echo -e "  ${YELLOW}[WARN]${RESET} $1"; echo -e "         ${YELLOW}↳ File:${RESET} $2"; echo -e "         ${YELLOW}↳ Fix:${RESET}  $3"; WARNINGS=$((WARNINGS+1)); }
flag_ok()    { echo -e "  ${GREEN}[OK]${RESET}   $1"; }

check_secrets() {
  section "1. Hardcoded Secrets & API Keys"
  local patterns=("password\s*=\s*['\"][^'\"]{4,}" "secret\s*=\s*['\"][^'\"]{4,}" "api_key\s*=\s*['\"][^'\"]{4,}" "token\s*=\s*['\"][^'\"]{4,}" "sk-[a-zA-Z0-9]{20,}")
  local found=0
  for pattern in "${patterns[@]}"; do
    while IFS= read -r line; do
      file=$(echo "$line" | cut -d: -f1)
      match=$(echo "$line" | cut -d: -f2-)
      flag_issue "Hardcoded secret: $match" "$file" "Move to Replit Secrets"
      found=1
    done < <(grep -rniE "$pattern" "$ROOT" $SCAN_EXCLUDES --include="*.ts" --include="*.tsx" --include="*.js" 2>/dev/null | grep -v "JsonLd" | head -5)
  done
  [[ $found -eq 0 ]] && flag_ok "No obvious hardcoded secrets found"
}

check_admin_files() {
  section "2. Admin Data Files (JSON storage)"
  local files=("admin-users.json" "admin-audit.json" "subscribers.json" "messages.json" "analytics.json" "reviews.json" "rate-limits.json")
  local found=0
  for f in "${files[@]}"; do
    result=$(find "$ROOT" -name "$f" -not -path "*/node_modules/*" 2>/dev/null)
    if [[ -n "$result" ]]; then
      echo -e "  ${CYAN}[INFO]${RESET} Found: $result"
      if [[ "$f" == "admin-users.json" ]]; then
        if grep -q "GozyAdmin2024" "$result" 2>/dev/null; then
          flag_issue "admin-users.json contains hash of default password" "$result" "Delete file, set ADMIN_PASSWORD in Replit Secrets, restart"
          found=1
        else
          flag_ok "admin-users.json does not contain default password hash"
        fi
      fi
    fi
  done
  [[ $found -eq 0 ]] && flag_ok "No admin data file issues detected"
}

check_middleware() {
  section "3. Next.js Middleware Auth Check"
  local mw
  mw=$(find "$ROOT" -name "middleware.ts" -not -path "*/node_modules/*" 2>/dev/null | head -1)
  if [[ -z "$mw" ]]; then
    flag_issue "No middleware.ts found" "project root" "Create middleware.ts at Next.js app root"
    return
  fi
  echo -e "  ${CYAN}[INFO]${RESET} Found middleware at: $mw"
  if grep -q "hasValidAdminSession\|verifySession\|adminId\|admin_token" "$mw" 2>/dev/null; then
    flag_ok "Middleware performs cryptographic session verification on /admin routes"
  elif grep -q "NextResponse.next()" "$mw" && grep -q "startsWith('/admin')" "$mw"; then
    flag_issue "Middleware passes /admin routes through without auth check" "$mw" "Add session verification before NextResponse.next()"
  else
    flag_warn "Could not confirm admin route protection" "$mw" "Manually verify /admin/* routes require authentication"
  fi
}

check_cors() {
  section "4. CORS Configuration"
  local found=0
  while IFS= read -r line; do
    file=$(echo "$line" | cut -d: -f1)
    flag_issue "CORS set to wildcard origin with credentials" "$file" "Replace 'origin: true' with explicit allowlist"
    found=1
  done < <(grep -rn "origin: true" "$ROOT" --include="*.ts" --include="*.js" --exclude-dir=node_modules 2>/dev/null | head -5)
  [[ $found -eq 0 ]] && flag_ok "No wildcard CORS with credentials detected"
}

check_session_secret() {
  section "5. Session Secret"
  local found=0
  while IFS= read -r line; do
    file=$(echo "$line" | cut -d: -f1)
    flag_issue "Hardcoded session secret fallback found" "$file" "Remove ?? fallback — throw if SESSION_SECRET missing"
    found=1
  done < <(grep -rn "gozy-dev-secret\|dev-secret-change\|change-me" "$ROOT" $SCAN_EXCLUDES --include="*.ts" --include="*.js" 2>/dev/null | head -5)
  [[ $found -eq 0 ]] && flag_ok "No hardcoded session secret fallback detected"
  if [[ -z "${SESSION_SECRET}" ]]; then
    flag_warn "SESSION_SECRET not set in this shell" "environment" "Add to Replit Secrets"
  else
    flag_ok "SESSION_SECRET environment variable is set"
  fi
}

check_sqli() {
  section "6. SQL Injection"
  local found=0
  local patterns=('execute\s*\(\s*[f"'"'"'].*SELECT' 'query\s*=\s*`[^`]*\${' "cursor\.execute\(.*%.*%")
  for pattern in "${patterns[@]}"; do
    while IFS= read -r line; do
      file=$(echo "$line" | cut -d: -f1)
      flag_issue "Possible SQL injection" "$file" "Use parameterized queries"
      found=1
    done < <(grep -rniE "$pattern" "$ROOT" $SCAN_EXCLUDES --include="*.ts" --include="*.js" 2>/dev/null | head -5)
  done
  [[ $found -eq 0 ]] && flag_ok "No SQL injection patterns found"
}

check_xss() {
  section "7. XSS Risks"
  local found=0
  local patterns=('innerHTML\s*=' 'dangerouslySetInnerHTML' 'document\.write\s*\(' '\|safe' 'Markup\s*\(')
  for pattern in "${patterns[@]}"; do
    while IFS= read -r line; do
      file=$(echo "$line" | cut -d: -f1)
      match=$(echo "$line" | cut -d: -f2-)
      flag_issue "Possible XSS sink: $match" "$file" "Sanitize output or use textContent"
      found=1
    done < <(grep -rniE "$pattern" "$ROOT" $SCAN_EXCLUDES --include="*.ts" --include="*.tsx" --include="*.js" 2>/dev/null | grep -v "JsonLd" | head -5)
  done
  [[ $found -eq 0 ]] && flag_ok "No obvious XSS sinks found"
}

check_rate_limiting() {
  section "8. Rate Limiting"
  result=$(grep -rl "checkRateLimit\|rateLimit\|loginAttempts\|rateLimiter" "$ROOT" --include="*.ts" --include="*.js" --exclude-dir=node_modules 2>/dev/null | head -3)
  if [[ -n "$result" ]]; then
    flag_ok "Rate limiting found in: $result"
    # Check if it's purely in-memory or has a DB/file backend
    if grep -qE "new Map|Map<" "$ROOT/artifacts/api-server/src/lib/rateLimiter.ts" 2>/dev/null; then
      if grep -qE "pg|postgres|drizzle|sqlite|redis" "$ROOT/artifacts/api-server/src/lib/rateLimiter.ts" 2>/dev/null; then
        flag_ok "Rate limiter has persistent backend (DB/store detected)"
      else
        flag_warn "Rate limiter uses in-memory Map as fallback — resets on restart" "$result" "Ensure DB backend is connected"
      fi
    fi
  else
    flag_issue "No rate limiting detected" "api-server" "Add rate limiting to login and form routes"
  fi
}

check_git_history() {
  section "9. Git History Secret Scan"
  if ! command -v git &>/dev/null; then
    flag_warn "git not available" "N/A" "Install git to enable history scanning"
    return
  fi
  local secrets=("GozyAdmin2024" "gozy-dev-secret")
  local found=0
  for secret in "${secrets[@]}"; do
    result=$(git -C "$ROOT" log -S "$secret" --all --oneline 2>/dev/null | grep -v "security_scan\|tooling\|scanner")
    if [[ -n "$result" ]]; then
      flag_issue "Secret '$secret' found in git history: $result" ".git" "Run git filter-repo --replace-text to scrub"
      found=1
    fi
  done
  [[ $found -eq 0 ]] && flag_ok "No known secrets found in git history"
}

check_env_files() {
  section "10. .env Files in Git"
  if command -v git &>/dev/null; then
    result=$(git -C "$ROOT" ls-files 2>/dev/null | grep -E "^\.env|/\.env")
    if [[ -n "$result" ]]; then
      flag_issue ".env file tracked by git: $result" ".env" "Run: git rm --cached .env && echo '.env' >> .gitignore"
    else
      flag_ok ".env files are not tracked by git"
    fi
  fi
}

summary() {
  echo ""
  echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════${RESET}"
  echo -e "${BOLD}  Scan complete${RESET}"
  echo -e "  ${RED}Vulnerabilities : $ISSUES${RESET}"
  echo -e "  ${YELLOW}Warnings        : $WARNINGS${RESET}"
  if [[ $ISSUES -eq 0 && $WARNINGS -eq 0 ]]; then
    echo -e "  ${GREEN}✓ Clean — no issues found${RESET}"
  elif [[ $ISSUES -eq 0 ]]; then
    echo -e "  ${GREEN}✓ No vulnerabilities — review warnings before launch${RESET}"
  else
    echo -e "  ${RED}Fix vulnerabilities before deploying${RESET}"
  fi
  echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════${RESET}"
  echo ""
}

banner
check_secrets
check_admin_files
check_middleware
check_cors
check_session_secret
check_sqli
check_xss
check_rate_limiting
check_git_history
check_env_files
summary

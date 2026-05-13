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

# ── 1. HARDCODED SECRETS ────────────────────────────────────
check_secrets() {
  section "1. Hardcoded Secrets & API Keys"
  local patterns=("password\s*=\s*['\"][^'\"]{4,}" "secret\s*=\s*['\"][^'\"]{4,}" "api_key\s*=\s*['\"][^'\"]{4,}" "token\s*=\s*['\"][^'\"]{4,}" "sk-[a-zA-Z0-9]{20,}" "GozyAdmin" "gozy-dev-secret")
  local found=0
  for pattern in "${patterns[@]}"; do
    while IFS= read -r line; do
      file=$(echo "$line" | cut -d: -f1)
      match=$(echo "$line" | cut -d: -f2-)
      [[ "$file" == *node_modules* || "$file" == *".next"* ]] && continue
      flag_issue "Hardcoded secret: $match" "$file" "Move to Replit Secrets (environment variables)"
      found=1
    done < <(grep -rniE "$pattern" "$ROOT" --exclude-dir="ui" --exclude-dir=".local" --include="*.ts" --include="*.tsx" --include="*.js" 2>/dev/null | grep -v "node_modules" | grep -v ".next" | head -5)
  done
  [[ $found -eq 0 ]] && flag_ok "No obvious hardcoded secrets found"
}

# ── 2. ADMIN DATA FILES ─────────────────────────────────────
check_admin_files() {
  section "2. Admin Data Files (JSON storage)"
  local files=("admin-users.json" "admin-audit.json" "subscribers.json" "messages.json" "analytics.json" "reviews.json" "rate-limits.json")
  local found=0
  for f in "${files[@]}"; do
    result=$(find "$ROOT" -name "$f" -not -path "*/node_modules/*" 2>/dev/null)
    if [[ -n "$result" ]]; then
      echo -e "  ${CYAN}[INFO]${RESET} Found: $result"
      # Check if admin-users was created with default password
      if [[ "$f" == "admin-users.json" ]]; then
        if grep -q "GozyAdmin2024" "$result" 2>/dev/null; then
          flag_issue "admin-users.json contains hash of default password" "$result" "Delete file, set ADMIN_PASSWORD in Replit Secrets, restart server"
          found=1
        else
          flag_ok "admin-users.json does not contain default password hash pattern"
        fi
      fi
    fi
  done
  [[ $found -eq 0 ]] && flag_ok "No admin data file issues detected"
}

# ── 3. MIDDLEWARE CHECK ─────────────────────────────────────
check_middleware() {
  section "3. Next.js Middleware Auth Check"
  local mw
  mw=$(find "$ROOT" -name "middleware.ts" -not -path "*/node_modules/*" 2>/dev/null | head -1)
  if [[ -z "$mw" ]]; then
    flag_issue "No middleware.ts found" "project root" "Create middleware.ts at Next.js app root"
    return
  fi
  echo -e "  ${CYAN}[INFO]${RESET} Found middleware at: $mw"
  if grep -q "NextResponse.next()" "$mw" && grep -q "startsWith('/admin')" "$mw"; then
    # Check if it's blindly passing admin through
    local admin_block
    admin_block=$(grep -A2 "startsWith('/admin')" "$mw" | grep "NextResponse.next()")
    if [[ -n "$admin_block" ]]; then
      flag_issue "Middleware passes ALL /admin routes through without auth check" "$mw" \
        "Replace 'return NextResponse.next()' for /admin with a real session/token verification"
    else
      flag_ok "Middleware appears to check auth on /admin routes"
    fi
  else
    flag_warn "Could not confirm admin route protection in middleware" "$mw" "Manually verify /admin/* routes require authentication"
  fi
}

# ── 4. CORS CHECK ───────────────────────────────────────────
check_cors() {
  section "4. CORS Configuration"
  local found=0
  while IFS= read -r line; do
    file=$(echo "$line" | cut -d: -f1)
    [[ "$file" == *node_modules* ]] && continue
    flag_issue "CORS set to 'origin: true' with credentials — accepts ANY origin" "$file" \
      "Replace 'origin: true' with explicit allowlist: origin: ['https://gozy.travel']"
    found=1
  done < <(grep -rn "origin: true" "$ROOT" --include="*.ts" --include="*.js" 2>/dev/null | grep -v node_modules | head -5)
  [[ $found -eq 0 ]] && flag_ok "No wildcard CORS with credentials detected"
}

# ── 5. SESSION SECRET ───────────────────────────────────────
check_session_secret() {
  section "5. Session Secret"
  local found=0
  while IFS= read -r line; do
    file=$(echo "$line" | cut -d: -f1)
    [[ "$file" == *node_modules* ]] && continue
    flag_issue "Hardcoded session secret fallback found" "$file" \
      "Remove the ?? fallback — throw an error if SESSION_SECRET is not set"
    found=1
  done < <(grep -rn "gozy-dev-secret\|change-me\|dev-secret" "$ROOT" --include="*.ts" --include="*.js" 2>/dev/null | grep -v node_modules | head -5)
  [[ $found -eq 0 ]] && flag_ok "No hardcoded session secret fallback detected"

  # Check if SESSION_SECRET env var is set
  if [[ -z "${SESSION_SECRET}" ]]; then
    flag_warn "SESSION_SECRET environment variable is not set in this shell" "environment" \
      "Add SESSION_SECRET to Replit Secrets with a 64-byte random hex value"
  else
    flag_ok "SESSION_SECRET environment variable is set"
  fi
}

# ── 6. SQL INJECTION ────────────────────────────────────────
check_sqli() {
  section "6. SQL Injection"
  local found=0
  local patterns=('execute\s*\(\s*[f"'"'"'].*SELECT' 'query\s*=\s*`[^`]*\${' "cursor\.execute\(.*%.*%")
  for pattern in "${patterns[@]}"; do
    while IFS= read -r line; do
      file=$(echo "$line" | cut -d: -f1)
      [[ "$file" == *node_modules* ]] && continue
      flag_issue "Possible SQL injection" "$file" "Use parameterized queries"
      found=1
    done < <(grep -rniE "$pattern" "$ROOT" --exclude-dir="ui" --exclude-dir=".local" --include="*.ts" --include="*.js" 2>/dev/null | grep -v node_modules | head -5)
  done
  [[ $found -eq 0 ]] && flag_ok "No SQL injection patterns found (using JSON file storage)"
}

# ── 7. XSS ──────────────────────────────────────────────────
check_xss() {
  section "7. XSS Risks"
  local found=0
  local patterns=('innerHTML\s*=' 'dangerouslySetInnerHTML' 'document\.write\s*\(' '\|safe' 'Markup\s*\(')
  for pattern in "${patterns[@]}"; do
    while IFS= read -r line; do
      file=$(echo "$line" | cut -d: -f1)
      [[ "$file" == *node_modules* || "$file" == *".next"* ]] && continue
      flag_issue "Possible XSS sink: $(echo "$line" | cut -d: -f2-)" "$file" "Sanitize output or use textContent"
      found=1
    done < <(grep -rniE "$pattern" "$ROOT" --exclude-dir="ui" --exclude-dir=".local" --include="*.ts" --include="*.tsx" --include="*.js" 2>/dev/null | grep -v node_modules | grep -v .next | head -5)
  done
  [[ $found -eq 0 ]] && flag_ok "No obvious XSS sinks found"
}

# ── 8. RATE LIMITING ────────────────────────────────────────
check_rate_limiting() {
  section "8. Rate Limiting"
  if grep -rq "express-rate-limit\|checkRateLimit\|rateLimit" "$ROOT" --include="*.ts" --include="*.js" 2>/dev/null | grep -v node_modules; then
    flag_ok "Rate limiting code detected"
  else
    # Try direct grep
    result=$(grep -rl "checkRateLimit\|rateLimit\|loginAttempts" "$ROOT" --include="*.ts" --include="*.js" 2>/dev/null | grep -v node_modules | head -3)
    if [[ -n "$result" ]]; then
      flag_ok "Rate limiting found in: $result"
      flag_warn "Rate limiter is in-memory — resets on server restart" "$result" \
        "Persist rate limit state to disk or use express-rate-limit with a store"
    else
      flag_issue "No rate limiting detected" "api-server" "Add express-rate-limit to login and form routes"
    fi
  fi
}

# ── 9. GIT HISTORY ──────────────────────────────────────────
check_git_history() {
  section "9. Git History Secret Scan"
  if ! command -v git &>/dev/null; then
    flag_warn "git not available — cannot scan history" "N/A" "Run: git log -S 'GozyAdmin2024' --all --oneline"
    return
  fi
  local secrets=("GozyAdmin2024" "gozy-dev-secret" "change-me")
  local found=0
  for secret in "${secrets[@]}"; do
    result=$(git -C "$ROOT" log -S "$secret" --all --oneline 2>/dev/null)
    if [[ -n "$result" ]]; then
      flag_issue "Secret '$secret' found in git history: $result" ".git" \
        "Run: git filter-repo --replace-text to scrub history, then rotate the credential"
      found=1
    fi
  done
  [[ $found -eq 0 ]] && flag_ok "No known secrets found in git history"
}

# ── 10. ENV FILE TRACKING ───────────────────────────────────
check_env_files() {
  section "10. .env Files in Git"
  if command -v git &>/dev/null; then
    result=$(git -C "$ROOT" ls-files 2>/dev/null | grep -E "^\.env|/\.env")
    if [[ -n "$result" ]]; then
      flag_issue ".env file is tracked by git: $result" ".env" \
        "Run: git rm --cached .env && echo '.env' >> .gitignore"
    else
      flag_ok ".env files are not tracked by git"
    fi
  fi
  # Check for .env files with real values
  find "$ROOT" -name ".env*" -not -path "*/node_modules/*" -not -name ".env.example" 2>/dev/null | while read -r f; do
    echo -e "  ${CYAN}[INFO]${RESET} Found env file: $f"
  done
}

# ── SUMMARY ─────────────────────────────────────────────────
summary() {
  echo ""
  echo -e "${CYAN}${BOLD}═══════════════════════════════════════════════${RESET}"
  echo -e "${BOLD}  Scan complete${RESET}"
  echo -e "  ${RED}Vulnerabilities : $ISSUES${RESET}"
  echo -e "  ${YELLOW}Warnings        : $WARNINGS${RESET}"
  if [[ $ISSUES -eq 0 && $WARNINGS -eq 0 ]]; then
    echo -e "  ${GREEN}No issues found!${RESET}"
  elif [[ $ISSUES -gt 3 ]]; then
    echo -e "  ${RED}Do not deploy — fix critical issues first.${RESET}"
  else
    echo -e "  ${YELLOW}Review findings above and apply fixes.${RESET}"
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

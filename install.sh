#!/usr/bin/env bash
# One-command install for gohighlevel-mcp-pro.
# Copies .env.example → .env, runs npm install + build, prints next steps.

set -euo pipefail

cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "❌ Node.js not found. Install Node 20+ from https://nodejs.org and re-run."
  exit 1
fi

NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "❌ Node $NODE_MAJOR detected. This server requires Node 20+."
  exit 1
fi

if [ ! -f .env ]; then
  if [ -f .env.example ]; then
    cp .env.example .env
    echo "✅ Created .env from .env.example. Edit it with your GHL_API_KEY + GHL_LOCATION_ID before starting."
  else
    echo "⚠️  No .env or .env.example found. You'll need to create one manually."
  fi
fi

echo "📦 Installing dependencies..."
npm install --silent

echo "🔨 Building TypeScript..."
npm run build

cat <<EOF

✨ Done. Next steps:

  1. Edit .env with your GoHighLevel credentials:
     - GHL_API_KEY    (from Settings → Private Integrations)
     - GHL_LOCATION_ID (from any sub-account URL)

  2. Add to your Claude Desktop config (\`~/Library/Application Support/Claude/claude_desktop_config.json\` on macOS):

     {
       "mcpServers": {
         "ghl": {
           "command": "node",
           "args": ["$(pwd)/dist/server.js"],
           "env": {
             "GHL_API_KEY": "...",
             "GHL_LOCATION_ID": "..."
           }
         }
       }
     }

  3. Restart Claude Desktop.

For Claude Code, run:

     claude mcp add ghl node $(pwd)/dist/server.js -e GHL_API_KEY=... -e GHL_LOCATION_ID=...

EOF

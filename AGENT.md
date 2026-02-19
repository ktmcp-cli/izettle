# AGENT.md — @ktmcp-cli/izettle

Reference for AI agents and automation using this CLI.

## Package

- **Name**: `@ktmcp-cli/izettle`
- **Binary**: `izettle`
- **Purpose**: Manage the iZettle Product Library via CLI
- **API Base**: `https://products.izettle.com`

## Authentication

The CLI uses Bearer token authentication. Credentials are stored locally via `conf`:

- `apiKey` — Bearer token for the Authorization header
- `orgId` — Organization UUID, required as path prefix for all endpoints

## Setup (one-time)

```bash
izettle config set --api-key <bearer_token> --org-id <organization_uuid>
```

Check status:

```bash
izettle config show
```

## Command Reference

### Config

| Command | Description |
|---|---|
| `izettle config set --api-key KEY --org-id UUID` | Save credentials |
| `izettle config show` | Show current config |
| `izettle config clear` | Remove all saved config |

### Products

| Command | Description |
|---|---|
| `izettle products list` | List all products |
| `izettle products list --limit N` | List up to N products |
| `izettle products list --json` | Raw JSON output |
| `izettle products get <uuid>` | Get one product |
| `izettle products create <name> <price>` | Create product (price in minor units) |
| `izettle products create <name> <price> --description TEXT --sku SKU` | Create with extras |
| `izettle products update <uuid> <name>` | Rename product |
| `izettle products update <uuid> <name> --price N` | Rename + reprice |
| `izettle products delete <uuid>` | Delete product |

### Categories

| Command | Description |
|---|---|
| `izettle categories list` | List all categories |
| `izettle categories list --json` | Raw JSON output |
| `izettle categories delete <uuid>` | Delete category |

### Discounts

| Command | Description |
|---|---|
| `izettle discounts list` | List all discounts |
| `izettle discounts list --json` | Raw JSON output |
| `izettle discounts delete <uuid>` | Delete discount |

### Images

| Command | Description |
|---|---|
| `izettle images list` | List library images |
| `izettle images list --json` | Raw JSON output |

### Import

| Command | Description |
|---|---|
| `izettle import status` | Check import job status |
| `izettle import status --json` | Raw JSON output |

## Output Modes

All list/get commands support `--json` for machine-readable output. Without `--json`, output is formatted for human reading with colors and spinners.

## Price Convention

Prices are in **minor currency units** (e.g., cents for USD/EUR). A price of `350` represents $3.50 or €3.50.

## Error Handling

On API errors, the CLI prints the HTTP status code and response body, then exits with code 1.

On configuration errors (missing API key or orgId), it prints an instructional message and exits with code 1.

## Source Files

| File | Purpose |
|---|---|
| `src/config.js` | Conf-based config management (`apiKey`, `orgId`) |
| `src/api.js` | All iZettle API calls (axios) |
| `src/index.js` | Commander CLI definition and command handlers |
| `bin/izettle.js` | Entry point (shebang, calls `program.parseAsync`) |

## API Endpoints Used

| Operation | Method | Path |
|---|---|---|
| List products | GET | `/organizations/{orgId}/products/v2` |
| Get product | GET | `/organizations/{orgId}/products/v2/{uuid}` |
| Create product | POST | `/organizations/{orgId}/products/v2` |
| Update product | PUT | `/organizations/{orgId}/products/v2/{uuid}` |
| Delete product | DELETE | `/organizations/{orgId}/products/v2/{uuid}` |
| List categories | GET | `/organizations/{orgId}/categories/v2` |
| Delete category | DELETE | `/organizations/{orgId}/categories/v2/{uuid}` |
| List discounts | GET | `/organizations/{orgId}/discounts` |
| Delete discount | DELETE | `/organizations/{orgId}/discounts/{uuid}` |
| List images | GET | `/organizations/{orgId}/images` |
| Import status | GET | `/organizations/{orgId}/import/status` |
| Get library | GET | `/organizations/{orgId}/libraries` |

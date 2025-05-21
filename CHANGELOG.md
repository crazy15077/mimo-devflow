# Changelog

## [2.1.0] - 2025-05-21

### Added
- Batch commit analyzer script (`scripts/analyze-commits.mjs`)
- Rate limiting middleware (30 req/min per IP)
- Docker support with multi-stage build
- GitHub Actions CI/CD pipeline
- Comprehensive test suite

### Changed
- Upgraded streaming to use native ReadableStream (removed eventsource-parser dep for SSE output)
- Improved error handling in MiMo client (retry on 429)

## [2.0.0] - 2025-05-19

### Added
- 4 analysis modes: review, refactor, security, performance
- Real-time SSE streaming from MiMo V2.5 Pro
- Token usage tracking in stats bar
- Glass-morphism dark UI

### Breaking
- Switched from REST polling to SSE streaming
- New API response format (event stream)

## [1.0.0] - 2025-05-18

### Added
- Initial release
- Basic code review via MiMo V2.5 Pro
- Single-mode analysis
- Simple UI

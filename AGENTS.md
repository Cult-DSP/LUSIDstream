# LUSIDstream Agent Guidance

Keep this repository small, inspectable, and focused on the LUSIDstream protocol.

## Do

- preserve packet compatibility and the v0.1 schema
- keep LUSIDstream as a submodule-friendly library, not a package
- keep dependencies limited to Node built-ins only
- use .mjs modules for ES module support
- update DESIGN.md and README.md when protocol behavior changes
- add tests for packet or timeline changes

## Do not

- build an audio engine, renderer, or playback system
- add LUSID schema changes here
- add package registry assumptions
- add package tooling or third-party dependencies
- add Spatial Root runtime assumptions
- add browser demos or slime mold demos in this repo
- overbuild interpolation beyond cart linear in v1

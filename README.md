# Onyx API reference

The generator uses Onyx and the ODOC v2 reader in `core.doc`. Put a matching compiler on `PATH` and set `ONYX_PATH` to its installation directory. Regenerate older documentation files with the new compiler.

```sh
onyx build --doc -o sample.wasm sample.onyx
onyx run src/main.onyx -- sample.wasm.odoc --output generated
```

The `./onyx-doc-gen` launcher forwards arguments to the same Onyx entry point. You can also build it once with `onyx build --multi-threaded -o generator.wasm src/main.onyx` and run `onyx run generator.wasm -- sample.wasm.odoc`. Static assets are embedded at compile time.

Serve the generated directory as your web root and open `/packages/index.html`. Set `--url-prefix` to change the package URL base. Static assets are served from `/static`. Use `--index README.md` for an additional landing page at `/index.html`.

For links to source, supply `--source-root`, `--repository` and `--revision`. The generator uses GitHub-style blob URLs. Use the same absolute source root recorded by the compiler.

## Merge target profiles

Use `--manifest inputs.json` in place of a single file. Each entry names a target, a file relative to the manifest, and optional compiler flags for compile-only examples.

```json
[
  {"target":"Onyx","path":"native.wasm.odoc","flags":["-r","onyx"]},
  {"target":"WASI","path":"wasi.wasm.odoc","flags":["-r","wasi"]}
]
```

The renderer groups declarations by package and qualified name. Identical signatures, notes, members and operator implementations share a list of supported targets. Search and navigation use the same anchors and availability data.

Use `--ignore-pkgs=main,example` to exclude package prefixes. Add `--supplement path.json` to supply missing notes for generated declarations. Each package key maps to an object with an `intro` and an `entries` map keyed by names such as `Stream.read` or `Error.Invalid`. Explicit source notes take precedence.

## Local checks

```sh
onyx run src/main.onyx -- --manifest inputs.json --coverage --json coverage.json
onyx run src/main.onyx -- --manifest inputs.json --check-examples
onyx run test_reference.onyx
```

Coverage is advisory. It counts public signatures and members and reports missing introductions, missing descriptions and unresolved explicit links. The example checker runs trusted fenced `onyx` programs and checks `onyx,compile` programs with the first matching profile. Use `onyx,fragment` for incomplete excerpts. Review snippets before running examples from another project.

## Source layout

- `src/library.onyx` loads and merges records from `core.doc`.
- `src/references.onyx` builds the shared symbol table and source links.
- `src/markdown.onyx` renders documentation comments and extracts fenced examples.
- `src/html.onyx` writes package pages, navigation, the search index and static assets.
- `src/checks.onyx` collects coverage and verifies examples.

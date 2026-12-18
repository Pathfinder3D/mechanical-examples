# Contributing a mechanical example

Use a branch and open a pull request with a short description of the mechanism, the parameter you changed and how to check the result.

1. Keep the example self-contained. Put the model in `examples/` and a longer motion study in `examples/motion/`. Use descriptive part names, dimensions in millimetres and angles in degrees.
2. Add the builder to [the catalog](examples/index.mjs). Include a useful default variant and document the parameter range in the README.
3. Test the default build and a changed parameter in [the model tests](test/models.test.mjs). Check joint travel, motion timing and references between parts.
4. Run `node --test` and `node tools/build.mjs` from the root. Open the generated file in the matching editor and verify the mechanism moves as intended.

Keep generated files, personal designs, application code and credentials out of the repository. Only contribute work you can share under the [Apache License 2.0](LICENSE). Include the SPDX license identifier in new source files.

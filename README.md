# FinalPrompt

An open library of prompts that are easy to find and copy. Search, fill in the variables, press Enter.

Each prompt is one Markdown file in `prompts/`. The website is built from those files; there is no database.

## Add a prompt

Follow [AGENTS.md](AGENTS.md). The rules are the same for people and agents.

## Run the website

You need Node.js 24 and pnpm.

```sh
pnpm install
pnpm dev     # http://localhost:3000
pnpm build   # writes the finished site to out/
```

A push to `main` publishes the site on GitHub Pages (`.github/workflows/deploy.yml`).

## License

The code and documentation are licensed under [Apache-2.0](LICENSE).

Each prompt keeps its own license. The `license`, `license_url`, `author` and `source_url` fields at the top of its file say which one applies and who wrote it.

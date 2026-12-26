# FinalPrompt

Prompts that people shared on X, ready to copy. Each one shows who wrote it, when, how long ago that was, and which AI models were current that day.

- `prompts/`: one Markdown file per prompt
- `people/`: one file per author
- `models.yml`: release dates of AI models

The website is built from those files; there is no database.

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

That license does not cover the files in `prompts/` or `public/avatars/`. They belong to the people who made them, and every prompt links to the original post. If one is yours and you want it removed, open an issue.

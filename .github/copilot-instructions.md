This repository is a curated list in README.md. Pull requests usually add one line.

When reviewing a pull request:

- Open the linked page and say whether it exists, is not archived, has a commit in the last six months and has working code today, not only plans.
- Check that the line names the app it drives, says how (MCP server, add-on, plugin, CLI) and what an agent can do, in one true sentence, and that any number in it matches the linked page.
- Check that "(official)" is used only when the app's own vendor publishes the project.
- Check that the entry sits in the section for its app, in the format `- [name](link) - Sentence.` or `- [name](link) (official) - Sentence.`, and that the link is not already in the list. `python site/build.py --check` catches format errors and duplicates.
- Flag forks or renamed copies of projects already listed, and changes to other people's entries that the pull request does not explain.
- Keep the review short. Do not comment on wording that is already correct.

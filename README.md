# Bíblia Online

A Chrome extension for reading and searching the whole Bible offline, in Portuguese and English. It is [published on the Chrome Web Store](https://chromewebstore.google.com/detail/b%C3%ADblia-online/pbfabhcohemllmkacfbmkagdnjmhinhm). The interface is in Portuguese.

![Search results for a phrase, with the matching words highlighted](store/out/screenshots/02-busca.png)

## Features

- Three complete translations: Almeida (1911), Bíblia Livre and King James Version
- Search by reference (`Jo 3:16`, `1co 13`, `gn 1:1-5`) or by words in the whole Bible
- Verse highlights in four colors, and copying of one or more verses with their reference
- Light and dark themes, and three text sizes
- Reopens at the verse where you stopped reading
- Keyboard: `/` opens the search and `Esc` closes it

## Run it locally

Requires Node.js 22.12 or newer.

```bash
git clone https://github.com/LuisGuilhermeRampaso/bible-extension.git
cd bible-extension
npm install
npm run build
```

Then open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and choose the `dist/` folder.

| Command | What it does |
|---|---|
| `npm run build` | Checks the types and builds the extension into `dist/` |
| `npm test` | Runs the tests |
| `npm run fetch-bibles` | Downloads the texts again and rebuilds `public/data/` |

## Technical decisions

- **The text ships with the extension.** Each book is one JSON file, loaded when it is needed. Reading and searching work offline, with no rate limits. If a file cannot be read, the extension falls back to a public API and caches the answer in IndexedDB.
- **Search runs in the browser.** What you type never leaves your computer. Accents and letter case are ignored, and a term must match the start of a word.
- **Accents still matter in one case.** In Portuguese, "Jó" is Job and "Jo" is short for John, so the reference parser checks the accent before removing it.
- **Verse numbers stay aligned.** A verse missing in a source is stored as an empty string, so the ones after it keep their numbers.
- **No runtime dependencies.** The popup is plain TypeScript and the DOM. The only Chrome permission is `storage`.

## Tests

The tests cover the reference parser, the search rules, the copied text and the network fallback. They also check the real data: all 66 books in the three translations must have the expected number of chapters and no empty chapter.

GitHub Actions runs the build and the tests on every pull request.

## Project structure

```
src/
├── popup/          Interface: pages, navigation and saved preferences
└── lib/
    ├── api/        Bundled text and the network fallback
    ├── domain/     Books, references, search and versions
    └── storage/    chrome.storage and IndexedDB
public/data/        Bible texts, one JSON file per book
scripts/            Script that downloads the texts
tests/              Unit and data tests
```

## Text sources and licenses

The texts were downloaded from [getBible](https://getbible.net).

- **Bíblia Livre**: [Creative Commons Attribution 3.0 Brazil](https://creativecommons.org/licenses/by/3.0/br/), from [Bíblia Livre](https://sites.google.com/site/biblialivre). Attribution is required. In Psalm 46, the source itself merges verse 3 into verse 2.
- **Almeida**: 1911 edition (reprint of 1900). The digital version is distributed under the GPL by getBible, from [manuscript4u](https://sites.google.com/site/manuscript4u/download). The original text is in the public domain.
- **King James Version**: [CrossWire Bible Society](https://gitlab.com/crosswire-bible-society/kjv) module, distributed under the GPL. The text is in the public domain outside the United Kingdom.
- **Lora font**: SIL Open Font License.

The code is under the [MIT License](LICENSE). See also the [privacy policy](PRIVACY.md).

## Author

Luis Guilherme Rampaso: [GitHub](https://github.com/LuisGuilhermeRampaso) · [LinkedIn](https://www.linkedin.com/in/luis-rampaso)

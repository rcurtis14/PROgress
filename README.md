# Fretboard

An app for learning the notes on the guitar neck. So far it draws the neck and
shows how loudly it hears you play.

## Run it

    npm install
    npm run dev      # open the address it prints
    npm run check    # types, tests and build: the same checks GitHub runs

The microphone works on `localhost` and on https pages, nowhere else.

## Where things are

- `src/fretboard/` draws the neck. `geometry.ts` holds the fret spacing maths.
- `src/audio/level.ts` turns sound samples into a loudness. No browser needed, so it is easy to test.
- `src/audio/useMicrophone.ts` asks for the microphone and handles everything that can go wrong with it.
- `src/App.tsx` puts them on one page.
- `.github/workflows/` checks every change, then publishes `main`.

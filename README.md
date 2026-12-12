# Voicefinder piece for Activepieces

[Voicefinder](https://voicefinder.io) is realistic AI text to speech with its own model, Voyager 1: 800+ voices in 68 languages, emotion tags and studio-quality audio with built-in AI-content marking.

This community piece adds Voicefinder to your [Activepieces](https://www.activepieces.com) flows.

## Actions

- **Text to Speech**: turns text (up to 10,000 characters) into an MP3 or WAV file with the voice you pick. Optional language, speed (0.85–1.25) and a free-text direction for the read.
- **List Voices**: searches the voice catalog by name, language and gender.
- **Get Balance**: characters left in the account and the active plan.
- **Custom API Call**: any other endpoint of the [Voicefinder API](https://voicefinder.io/en/developers).

## Install

In Activepieces (self-hosted or a plan that allows custom pieces): **Settings → Pieces → Install piece → npm**, package name `activepieces-piece-voicefinder`.

## Credentials

Create an API key (starts with `vf_`) in the [Voicefinder developer portal](https://voicefinder.io/en/developers) and paste it when you add the connection. The key is sent in the `x-api-key` header to `https://api.voicefinder.io/v1`.

## Links

- API reference: https://voicefinder.io/en/developers
- OpenAPI: https://voicefinder.io/openapi.json
- Support: support@voicefinder.io

## License

MIT

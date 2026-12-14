# Coda

Coda is a local player for a folder of `.mp3` and `.flac` files. Open it in a browser to browse artists and albums, queue tracks, and play them on this machine or on UP2STREAM speakers. It also plays internet radio, plays a YouTube link, and controls a Yamaha RX-V673. Years, genres, and album tags are edited by hand.

Audio files in `music/` stay the source of truth. Coda keeps a SQLite index of artists, albums, genres, and tracks in `catalog.sqlite`, rebuilt from tags when the library changes.

---

## Setup

```bash
cd /path/to/coda
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
mkdir -p music
cp .env.example .env
```

Put your audio files in `music/`.

ffmpeg is needed for the command-line curator, the volume normalizer, and YouTube audio that is not already m4a or mp3. yt-dlp downloads that audio.

---

## Run

```bash
.venv/bin/python webapp.py
# open http://127.0.0.1:8765
```

Bind host and port with env vars (defaults: `127.0.0.1:8765`, reload on):

```bash
HOST=0.0.0.0 PORT=8765 RELOAD=0 .venv/bin/python webapp.py
```

To keep it running on a Debian or Ubuntu host, see **[deploy/README.md](deploy/README.md)** for the systemd unit and optional nginx basic auth.

Coda has **no built-in login**. Use a trusted LAN, Tailscale/VPN, or reverse-proxy auth before exposing it beyond your network.

The **Dark** / **Light** button in the header is stored in this browser.

### Household profiles

Use the header menu (**Jeff**, **Trang**, **Kurt**) to say who is listening. Each profile has its own local music queue (synced per profile under `data/queues/`), track ratings, and Radio **To buy** list. Speaker checkboxes and group host are per profile in `data/profiles/<id>/player_prefs.json`; device names and IPs stay shared in `player_config.json`.

Jeff keeps any ratings, **To buy** entries, and queue that existed before profiles were enabled. Trang and Kurt start with empty queues and unrated tracks until they rate or add items.

House playback (library, radio, or YouTube on UP2STREAM) locks the checked speakers for that profile. Another profile sees **In use** on those devices and cannot check them until playback stops, unless they confirm **Take over** on play. **Browser** playback does not use speaker locks, so one person can listen in the browser while another uses Kitchen (or another room) on the speakers.

Profiles are honor-system on a trusted LAN, not separate logins. Send the active profile with every API call via the `X-Coda-Profile` header (the web UI does this automatically).

---

## Player

Choose **Output** before you play.

- **Browser** plays on this page.
- While local music is playing in the browser, you can switch **Output** to **House Location(s)** to move the current track (at the same position), the remaining queue, and playback to the checked speakers.
- Switch **Output** back to **Browser** while local music is playing on house speakers to continue here at the same position (speakers stop).
- **UP2STREAM** plays on the checked Linkplay / Arylic speakers. Add each speaker by name and IP; the list is stored in `player_config.json`. Each speaker has its own volume and mute.
- If you open Coda through a **reverse proxy** or DNS name in the browser, set **`MEDIA_BASE_URL`** in `.env` to the LAN origin speakers can reach (for example `http://192.168.1.128:8765`). See [deploy/README.md](deploy/README.md).
- With two or more speakers checked, they play in sync. On **Play**, the host is the speaker at `DEFAULT_SYNC_HOST` in `webapp.py` (Living Room) when that location is checked; otherwise it is the saved group host. Pick every location you want **before** you press Play.
- While house playback is running, location checkboxes are locked (the Linkplay/4Stream app can regroup live; Coda does not). **Stop** playback, change locations, then **Play** again.
- House queue **auto-advance** (next track on speakers without clicking Play in the browser) resets the client’s fetch timer; a brief “waiting for speaker” hint is normal. A red **cannot fetch** banner only appears after a **debounced** failure (not at every track change). If speakers are playing, the status line clears when playback recovers.
- Server diagnostics: append-only `logs/house-playback.jsonl` (play, `media_fetch`, `queue_advance`, UP2STREAM 502) plus `[house]` lines in `journalctl -u winnowtunes`. Export journal play/media/restarts with `deploy/export-playback-journal.py`.

Then open **Radio**, **Local music**, or **YouTube**.

### Local music

Browse by **Artist**, **Album**, or **Tracks**. Search matches artist, title, album, or album artist. Filter by all songs, not verified, verified, or missing a year. On the **Tracks** table, use **Rating** to browse all tracks, loved, liked, liked and loved, unrated, or disliked. Sort the table, and show or hide columns.

Each profile has its own rating per track in `catalog.sqlite` (`track_ratings` only; the old `tracks.rating` column is removed after migration). States: **unrated** (default), **dislike**, **like**, or **love**. While a library song is playing, use **Dislike**, **Like**, **Love**, or **Clear** in the now-playing panel. With **Show household ratings** on in **Options → Playback**, other members’ ratings appear under the buttons while a track is playing and in the **Edit** track dialog.

Browse everything you have rated: **Options → My ratings** (opens **Tracks** with filter **Any rated (mine)**), or pick that filter on the **Tracks** toolbar. Play and queue from the table as usual. In **Options → Playback**, **Skip my disliked tracks** (off by default) leaves songs you have disliked out of shuffle, play-all, album playback, and the next track. **Ask where to play** (off by default) shows the device vs house speakers prompt before every Play. **Show household ratings** (off by default) shows other household members’ ratings on now playing and when editing a track. These three playback settings are stored in this browser.

- **Play** starts a song. **Queue** adds it.
- **Play all** and **Shuffle all** replace the queue with the songs currently shown and start the first one.
- The local music queue (tracks, order, and which row is current) is stored on the server per profile (`data/queues/<profile>.json`). Load Coda as the same person on another device to see the same queue. Two tabs editing the same profile’s queue use revision sync (409 on conflict). **Send to** speaker checkboxes are per profile on the server; **Skip my disliked tracks**, **Ask where to play**, and **Show household ratings** stay in each browser’s storage.
- The player bar stays available when the library is collapsed: pause, next, stop, seek, and the queue.
- On an album, **Edit album** writes the title, artist, year, and genre you type onto every track in that album.

### Radio

Search [Radio Browser](https://www.radio-browser.info/) by station name and save favorites in `radio_favorites.json`. Starting a station stops the current song. Stopping the station does not resume the queue. HLS stations play in the browser only.

### YouTube

Search YouTube by title or artist, then press **Play** on a result. You can also paste a `youtube.com`, `music.youtube.com`, `youtu.be`, or `youtube-nocookie.com` link and press **Play**. The link has to name one video. A playlist link with no video, and a live or upcoming stream, are refused. Search skips live and upcoming streams in the results list.

The first play waits while yt-dlp downloads the audio, preferring m4a. Other formats are converted to mp3 with ffmpeg. Later plays of the same video use the file in `cache/youtube/`.

There is no time limit on that cache. Coda keeps the 8 videos used most recently and drops the oldest when a 9th is downloaded. Playing a cached video counts as a new use, so it is kept. The video you just started is never the one removed.

The browser plays the downloaded file. Speakers do too, except a video of 3 hours or longer. Those are sent to the speakers as a live 128 kbps MP3 stream, so the speaker does not have to read the index inside a multi-hour file. Seeking one of those restarts the stream at the new position.

Starting a video stops the current song or station and does not resume the queue.

### Receiver

The options menu talks to a Yamaha RX-V673 at `HOST` in `yamaha.py`. It can turn the main zone on or put it in standby (standby also turns off Zone 2), pick an input, and switch between 2 Channel Stereo and 7 Channel Stereo. Choosing an input while the zone is in standby does power it on.

When a house location marked **Attached to Yamaha receiver** is selected, or house playback starts with that location already selected, Coda tries to turn the receiver on, switch to the **4Stream** input, and set **2ch Stereo**. Failures are logged on the server and do not block playback.

#### Receiver Controls

**Options → Receiver Controls** opens one dialog for the **Yamaha RX-V673** (living room) and **Pioneer VSX-01TXH**. A strip of **Scenes** sits at the top; the active scene is highlighted. Each receiver gets a card with a status pill and power button, then volume (plus mute and **2ch / 7ch** on the Yamaha), then source buttons. On wide screens the two cards sit side by side.

Tap a source to power on and select that input, optionally applying a **volume on select** you configure per button. Inputs with a custom label, the current input, and inputs used by a scene show first; the rest fold under **More inputs**, and that choice is remembered per receiver. Tap **Edit layout** in the footer to customize: drag buttons by the **⋮⋮** handle, use **✎** to rename a button (labels stored in Coda only), set default volume, or show/hide it, and add scenes with **+ New scene**. **Save** keeps the new order; **Cancel** (or closing the dialog) reverts it. Hidden Yamaha/Pioneer inputs appear in a **Hidden inputs** list in edit mode.

Yamaha layout is saved in `yamaha_remote.json`; Pioneer layout in `pioneer_remote.json`. **Scenes** at the top of the dialog are saved in `receiver_scenes.json`. In **Edit layout**, use **+ New scene** to add one, **✎** to change label, an optional **note** (helper text shown under the scene button), Yamaha and Pioneer inputs, optional **volume on select** per receiver (blank uses that input’s remote-button preset, if any), **2ch / 7ch** sound mode, and optionally **Turn on Zone 2** (powers Yamaha Zone 2 when that scene runs; scenes without the option leave Zone 2 unchanged). You can still edit those JSON files by hand; restart Coda after JSON or Python changes (production uvicorn has no `--reload`).

Pioneer source buttons default to **factory RS-232 names** (for example TV/SAT, DVR 2). Coda does not read input names from the receiver over serial. Use **✎** to set house names (Up2Stream, CD Changer, and so on) on the correct Pioneer input codes for your unit.

---

## Library tools

These live in the options menu.

| Action | What it does |
|--------|----------------|
| **Library stats** | Artist, album, and track counts, year-confidence totals, most-played tracks and artists, and a recent play log (tabbed) |
| **Rescan / Ingest** | Adds files in `music/` that are not in the library yet. Does not change tags |

Fix tags on a **track** with **Edit** in the library table, or on an **album** with **Edit album** when browsing albums. **Edit** writes artist, title, album, album artist, year, genre, and notes. Artist or title changes also rename the file. The song is marked verified. **Look up on MusicBrainz** fills the song form with a year and matching recordings, and **Suggest from MusicBrainz** does the same for an album year and genre. Neither writes until **Save & verify**. A song with no year cannot be verified. Optional **Confidence** and **Source** columns are available from the Columns menu.

### Greatest Hits compilation

**Options → Add to Greatest Hits…** uploads new `.mp3` or `.flac` singles into the *Greatest Hits of 60s, 70s & 80s* album (`music/03 - Compilations/Greatest Hits of 60s_70s _80s/`).

1. Choose files or drop them on the dialog. Each upload is held in `data/compilation_staging/` and is not in the library yet.
2. Check each song's artist, title, year, and genre, which are filled in from its tags. **Look up year** asks MusicBrainz; click a match to fill the fields. A warning shows if the artist and title are already in the library, or if the year is missing.
3. Put the songs in order with ↑ / ↓. They are numbered after the album's highest track number, in the order listed. Existing tracks are never renumbered.
4. **Add N songs to album** tags each file (album, album artist Various Artists, track `N/N`, disc 1/1, compilation flag), saves it to the album folder as `Artist - Title - Year.ext`, and adds it to the library. A year you entered is marked verified.

If any song in the batch would overwrite a file already in the folder, nothing is added. **Cancel** deletes the staged uploads, and uploads left over for a day are deleted on startup. Audio is never re-encoded.

Editing a track in that folder with **Edit** keeps the `Artist - Title - Year` name, without a track-number prefix.

Uploads go through nginx one file at a time, so `client_max_body_size` (50m in `deploy/nginx-winnowtunes.conf`) is the largest single file you can add.

Covers are taken from a picture already next to the album, then from a picture embedded in a track, then from the Cover Art Archive. Cached covers live in `art/`. On startup the app can fill missing covers in the background (`CODA_ART_FILL`). **Edit album** can **Find covers** and pick a Cover Art Archive or local picture. That replaces the cached cover and overwrites `folder.jpg` immediately.

### Confidence

| Value | Meaning |
|-------|---------|
| `verified` | You confirmed the year |
| `high` | A past lookup found strong agreement |
| `medium` | A past lookup was uncertain |
| `low` | Tag or filename fallback, or a weak match |
| `missing` | No year found |

These values are records of earlier lookups. Edit and Edit album can ask MusicBrainz for a suggestion, and nothing is written until you save. Rescan only indexes new files.

**Ratings** live in `catalog.sqlite` only (not `songs_meta.json`). Back up `catalog.sqlite` to preserve them. CSV match and similar exports do not include ratings.

Run rating checks:

```bash
.venv/bin/python -m unittest test_ratings
```

---

## Command-line tools

These are separate from the player.

### Curator (`curate_music.py`)

Play songs one at a time in a terminal and keep or delete them. Needs **ffplay** and an interactive terminal.

```bash
python3 curate_music.py
```

| Key | Action |
|-----|--------|
| **k** | Keep (saved in `curate_progress.txt`, skipped next run) |
| **d** | Delete the file and go to the next song |
| **space** | Skip ahead 30 seconds |
| **q** | Quit |

With `"auto_skip": true` in `curate_config.json` (the default), each track is sampled: 10 seconds, skip 1 minute, 10 seconds. Set it to `false` to play the whole song. Copy `curate_config.json.example` to `curate_config.json` to change it.

### Volume normalizer (`normalize_volume.py`)

Rewrites every `.mp3` and `.flac` in `music/` to a target LUFS (EBU R128) so playback level is consistent. Needs **ffmpeg** and **ffprobe**. Files are re-encoded in place (MP3 at 320 kbps, FLAC lossless).

```bash
python3 normalize_volume.py              # -14 LUFS
python3 normalize_volume.py --dry-run
python3 normalize_volume.py --lufs -16   # quieter, Apple-style
```

### Plex album retagger (`retag_album.py`)

Retags every track as one compilation album, ordered by original release year, so Plex can play them in sequence. Tagging does not rename files. This tool can still ask MusicBrainz for a year. Pass `--no-musicbrainz` to skip that.

```bash
.venv/bin/python retag_album.py --dry-run
.venv/bin/python retag_album.py
.venv/bin/python retag_album.py --rename --dry-run
.venv/bin/python retag_album.py --rename
```

Rename pattern: `001 - Survivor - Eye of the Tiger - 1982.mp3`. Run retag first, then `--rename`. Optional: `--album`, `--album-artist`, `--no-musicbrainz`, `--force`.

Year resolution: verified or high `songs_meta` → MusicBrainz cache or lookup → embedded tags → missing (sorted last).

In Plex, point a library at the folder, turn on **Prefer local metadata**, and rescan.

---

## Folder layout

```
Coda/
├── README.md
├── requirements.txt
├── webapp.py                # Player and library UI
├── catalog.py               # SQLite artist / album / track index
├── music_lib.py             # Tags and metadata helpers
├── album_art.py             # Cover lookup and folder.jpg
├── youtube.py               # YouTube download and speaker stream
├── up2stream.py             # Linkplay / UP2STREAM client
├── yamaha.py                # Yamaha RX-V673 client
├── radio.py                 # Radio Browser search and favorites
├── templates/ / static/     # UI
├── deploy/                  # systemd unit and nginx sample
├── player_config.json       # Saved speakers
├── radio_favorites.json     # Saved stations
├── catalog.sqlite           # Library index
├── songs_meta.json          # Confidence and verified years
├── art/                     # Cached album covers
├── cache/youtube/           # Downloaded YouTube audio (kept out of git)
├── curate_music.py          # Terminal curator
├── normalize_volume.py      # Loudness normalizer
├── retag_album.py           # One-album retag for Plex
└── music/                   # Your .mp3 and .flac files
```

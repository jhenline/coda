(() => {
  const $ = (id) => document.getElementById(id);

  const searchEl = $("search");
  const searchModeArtistsBtn = $("search-mode-artists");
  const searchModeAlbumsBtn = $("search-mode-albums");
  const searchModeSongsBtn = $("search-mode-songs");
  const confidenceEl = $("confidence");
  const ratingFilterEl = $("rating-filter");
  const ratingFilterField = ratingFilterEl ? ratingFilterEl.closest(".field") : null;
  const genreFilterEl = $("genre-filter");
  const genreFilterField = genreFilterEl ? genreFilterEl.closest(".field") : null;
  const sortEl = $("sort");
  const libraryCrumb = $("library-crumb");
  let libraryView = { artistId: "", artistName: "", albumId: "", albumName: "" };
  const bodyEl = $("songs-body");
  const statsEl = $("stats");
  const statusEl = $("status");
  const rescanBtn = $("btn-rescan");
  const lookupResultEl = $("lookup-result");
  const lookupResultTitle = $("lookup-result-title");
  const lookupResultDetail = $("lookup-result-detail");
  const playerBar = $("player-bar");
  const playerDock = $("player-dock");
  const sourceSection = $("source-section");
  const DOCK_QUERY = "(pointer: coarse), (max-width: 640px)";
  const WIDGET_QUERY = "(max-width: 24rem) and (pointer: fine)";
  const widgetIdle = $("widget-idle");
  const player = $("player");
  const nowBox = $("now-box");
  const nowBoxArt = $("now-box-art");
  const nowBoxKicker = $("now-box-kicker");
  const nowBoxTitle = $("now-box-title");
  const nowBoxAlbum = $("now-box-album");
  const nowBoxYear = $("now-box-year");
  const nowBoxArtist = $("now-box-artist");
  const nowBoxInfo = $("now-box-info");
  const nowBoxLookup = $("now-box-lookup");
  const nowBoxOwn = $("now-box-own");
  const nowBoxOwnActions = $("now-box-own-actions");
  const nowBoxOwnAdd = $("now-box-own-add");
  const nowBoxRating = $("now-box-rating");
  const nowBoxRatingsOthers = $("now-box-ratings-others");
  const editHouseholdRatings = $("edit-household-ratings");
  const householdRatingsCache = new Map();
  const skipDislikedEl = $("skip-disliked");
  const askWhereToPlayEl = $("ask-where-to-play");
  const showHouseholdRatingsEl = $("show-household-ratings");
  let radioNowQuery = null;
  const aboutCache = new Map();
  const aboutPending = new Map();
  let aboutRequest = 0;
  const lyricsCache = new Map();
  const lyricsPending = new Map();
  const queuePanel = $("queue-panel");
  const queueList = $("queue-list");
  const queueToggle = $("btn-queue-toggle");
  const queueToggleCount = $("queue-toggle-count");
  const queueToggleAction = $("queue-toggle-action");
  const scrubber = $("player-scrubber");
  const timeElapsed = $("player-time-elapsed");
  const timeDuration = $("player-time-duration");
  const outputSelect = $("output-select");
  const up2DevicesWrap = $("up2stream-devices-wrap");
  const up2DevicesEl = $("up2stream-devices");
  const groupVolume = $("group-volume");
  const groupVolumeSlider = $("group-volume-slider");
  const groupVolumeDown = $("group-volume-down");
  const groupVolumeUp = $("group-volume-up");
  const groupVolumeValue = $("group-volume-value");
  const deviceAddForm = $("device-add");
  const deviceAddToggle = $("device-add-toggle");
  const deviceReorderToggle = $("device-reorder-toggle");
  let deviceReorderMode = false;
  const up2Hint = $("up2stream-hint");
  const browserVolume = $("browser-volume");
  const browserVolumeSlider = $("browser-volume-slider");
  const browserVolumeDown = $("browser-volume-down");
  const browserVolumeUp = $("browser-volume-up");
  const receiverControlsDialog = $("receiver-controls-dialog");
  const rcYamahaStatus = $("rc-yamaha-status");
  const rcYamahaGrid = $("rc-yamaha-grid");
  const rcYamahaHidden = $("rc-yamaha-hidden");
  const rcYamahaHint = $("rc-yamaha-hint");
  const rcYamahaRetry = $("rc-yamaha-retry");
  const rcYamahaVolumeSlider = $("rc-yamaha-volume-slider");
  const rcYamahaVolumeDown = $("rc-yamaha-volume-down");
  const rcYamahaVolumeUp = $("rc-yamaha-volume-up");
  const rcYamahaVolumeValue = $("rc-yamaha-volume-value");
  const rcYamahaMute = $("rc-yamaha-mute");
  const rcYamahaOff = $("rc-yamaha-off");
  const rcPioneerStatus = $("rc-pioneer-status");
  const rcPioneerGrid = $("rc-pioneer-grid");
  const rcPioneerHidden = $("rc-pioneer-hidden");
  const rcPioneerHint = $("rc-pioneer-hint");
  const rcPioneerRetry = $("rc-pioneer-retry");
  const rcPioneerVolumeSlider = $("rc-pioneer-volume-slider");
  const rcPioneerVolumeDown = $("rc-pioneer-volume-down");
  const rcPioneerVolumeUp = $("rc-pioneer-volume-up");
  const rcPioneerVolumeValue = $("rc-pioneer-volume-value");
  const rcPioneerOff = $("rc-pioneer-off");
  const rcPioneerVolScaleMin = $("rc-pioneer-vol-scale-min");
  const rcPioneerVolScaleMax = $("rc-pioneer-vol-scale-max");
  const rcScenesHint = $("rc-scenes-hint");
  const rcScenesGrid = $("rc-scenes-grid");
  const rcScenesSection = $("rc-section-scenes");
  const rcSceneAdd = $("rc-scene-add");
  const rcYamahaSection = $("rc-section-yamaha");
  const rcYamahaPill = $("rc-yamaha-pill");
  const rcYamahaMore = $("rc-yamaha-more");
  const rcPioneerSection = $("rc-section-pioneer");
  const rcPioneerPill = $("rc-pioneer-pill");
  const rcPioneerMore = $("rc-pioneer-more");
  const rcEditToggle = $("rc-edit-toggle");
  const rcEditBar = $("rc-edit-bar");
  const rcEditSave = $("rc-edit-save");
  const rcEditCancel = $("rc-edit-cancel");
  let rcEditMode = false;
  let rcSceneBusy = false;
  let rcYamahaVolumeDragging = false;
  let rcYamahaVolumeTimer = null;
  let rcPioneerVolumeDragging = false;
  let rcPioneerVolumeTimer = null;
  let rcYamahaBusy = false;
  let rcPioneerBusy = false;
  let rcYamahaAllInputs = [];
  let rcPioneerAllInputs = [];
  const sound2ch = $("btn-sound-2ch");
  const sound7ch = $("btn-sound-7ch");
  const SOUND_2CH = "2ch Stereo";
  const SOUND_7CH = "7ch Stereo";
  let rcScenes = [];
  let rcScenesOrder = [];
  const dialog = $("edit-dialog");
  const editForm = $("edit-form");
  const editArtist = $("edit-artist");
  const editTitle = $("edit-title");
  const editYear = $("edit-year");
  const editAlbum = $("edit-album");
  const editAlbumArtist = $("edit-album-artist");
  const editGenre = $("edit-genre");
  const editNotes = $("edit-notes");
  const editAlbumBtn = $("btn-edit-album");
  const albumDialog = $("album-edit-dialog");
  const albumEditForm = $("album-edit-form");
  const albumEditLabel = $("album-edit-label");
  const albumEditTitle = $("album-edit-title");
  const albumEditArtist = $("album-edit-artist");
  const albumEditYear = $("album-edit-year");
  const albumEditGenre = $("album-edit-genre");
  const albumEditShelf = $("album-edit-shelf");
  const albumSuggestBtn = $("album-suggest");
  const albumSuggestResult = $("album-suggest-result");
  const albumSuggestActions = $("album-suggest-actions");
  const albumUseYear = $("album-use-year");
  const albumUseGenre = $("album-use-genre");
  const albumArtCurrent = $("album-art-current");
  const albumFindCoversBtn = $("album-find-covers");
  const albumArtStatus = $("album-art-status");
  const albumArtGrid = $("album-art-grid");
  const albumCoverBust = new Map();
  const songSuggestBtn = $("song-suggest");
  const songSuggestResult = $("song-suggest-result");
  const songSuggestActions = $("song-suggest-actions");
  const songUseYear = $("song-use-year");
  const editSongLabel = $("edit-song-label");
  const editCandidates = $("edit-candidates");

  let songs = [];
  let artistRows = [];
  let albumRows = [];
  let editingId = null;
  const PROFILE_STORAGE_KEY = "coda.profileId";
  let profileId = localStorage.getItem(PROFILE_STORAGE_KEY) || "jeff";
  const profileSelect = $("profile-select");
  function queueStorageKey() {
    return `coda-queue-${profileId}`;
  }
  function profileHeaders() {
    return { "X-Coda-Profile": profileId };
  }
  const NOW_PLAYING_KEY = "coda.nowPlaying";
  const QUEUE_COLLAPSED_KEY = "coda.queueCollapsed";
  const PLAYER_DOCK_COLLAPSED_KEY = "coda.playerDockCollapsed";
  let queueCollapsed = localStorage.getItem(QUEUE_COLLAPSED_KEY) === "1";
  let playerDockCollapsed = localStorage.getItem(PLAYER_DOCK_COLLAPSED_KEY) === "1";
  const dockToggle = $("btn-dock-toggle");
  const dockToggleBar = $("btn-dock-toggle-bar");
  let queue = [];
  let queueIndex = -1;
  let queueRevision = 0;
  let queueSyncInFlight = false;
  let queueNeedsSync = false;
  let queueAdvancing = false;
  let suppressQueueAdvance = false;
  let queueActivated = false;
  let playbackEpoch = 0;
  let playingId = null;
  let currentStation = null;
  let currentYoutube = null;
  let isPaused = false;
  let scrubbing = false;
  let debounceTimer = null;
  let hostSaveTimer = null;
  let remotePollTimer = null;
  let ignoreRemoteStopUntil = 0;
  let remotePlayStartedAt = 0;
  let houseMediaOrigin = "";
  let remoteStuckPollCount = 0;
  let lastRemoteStatusError = "";
  let remoteDurationSecs = 0;
  const PLAY_LOG_THRESHOLD = 0.25;
  let playLogged = false;
  let playDurationKnown = false;
  let adoptingHouseQueue = false;
  let handoffSeekPending = null;
  let handoffSeekApplying = false;
  let handoffBrowserPending = null;
  let lastOutput = "browser";
  let volumeDraggingId = null;
  let volumeSaveTimers = {};
  let groupVolumeDragging = false;
  let groupVolumePointer = false;
  let groupVolumeAnchor = null;
  let groupVolumeSaveTimer = null;
  let groupVolumeDragTimer = null;
  let playerGroupHostId = "";
  let houseSelectionLocked = false;
  let lastHouseGroupJoinAt = 0;
  const HOUSE_GROUP_JOIN_GRACE_MS = 4500;
  const HOUSE_SELECTION_LOCK_HINT =
    "Stop house playback before adding or removing locations.";
  let playerDevices = [];
  let editingDeviceId = null;
  let toneOpenIds = new Set();
  let toneSaveTimers = {};
  const REMOTE_FETCH_WAIT_MS = 6000;
  const OUTPUT_STORAGE_KEY = "coda.output";
  const BROWSER_VOLUME_KEY = "coda.browserVolume";
  const SOURCE_STORAGE_KEY = "coda.source";
  const SOURCE_IDS = ["radio", "library", "youtube"];

  const COLUMN_DEFS = [
    { id: "art", label: "Cover" },
    { id: "track", label: "#" },
    { id: "artist", label: "Artist" },
    { id: "title", label: "Title" },
    { id: "album", label: "Album" },
    { id: "year", label: "Year" },
    { id: "genre", label: "Genre" },
    { id: "duration", label: "Duration" },
    { id: "format", label: "Format" },
    { id: "rating", label: "Rating" },
    { id: "confidence", label: "Confidence" },
    { id: "source", label: "Source" },
    { id: "actions", label: "Actions" },
  ];
  const DEFAULT_COLUMNS = {
    art: true,
    track: true,
    artist: true,
    title: true,
    album: false,
    year: true,
    genre: true,
    duration: true,
    format: true,
    rating: false,
    confidence: false,
    source: false,
    actions: true,
  };
  const COLUMNS_STORAGE_KEY = "coda.columns";
  const SKIP_DISLIKED_KEY = "coda.skipDisliked";
  const ASK_WHERE_KEY = "coda.askWhereToPlay";
  const SHOW_HOUSEHOLD_RATINGS_KEY = "coda.showHouseholdRatings";
  const SEARCH_MODE_KEY = "coda.searchMode";
  function parseSearchMode(value) {
    if (value === "songs" || value === "albums") return value;
    return "artists";
  }
  let searchMode = parseSearchMode(localStorage.getItem(SEARCH_MODE_KEY));

  function loadColumnPrefs() {
    try {
      const raw = localStorage.getItem(COLUMNS_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_COLUMNS };
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_COLUMNS, ...parsed };
    } catch {
      return { ...DEFAULT_COLUMNS };
    }
  }

  let columnPrefs = loadColumnPrefs();

  function saveColumnPrefs() {
    localStorage.setItem(COLUMNS_STORAGE_KEY, JSON.stringify(columnPrefs));
  }

  const TRACK_HEAD_HTML = `
              <th data-col="art" aria-label="Cover"></th>
              <th data-col="track">#</th>
              <th data-col="artist">Artist</th>
              <th data-col="title">Title</th>
              <th data-col="album">Album</th>
              <th data-col="year">Year</th>
              <th data-col="genre">Genre</th>
              <th data-col="duration">Duration</th>
              <th data-col="format">Format</th>
              <th data-col="rating">Rating</th>
              <th data-col="confidence">Confidence</th>
              <th data-col="source">Source</th>
              <th data-col="actions">Actions</th>`;
  const songsTable = $("songs-table");
  const songsHeadRow = songsTable.querySelector("thead tr");
  const sortField = sortEl.closest(".field");
  const columnsField = $("columns-menu").closest(".field");
  const libraryToolbar = $("library-panel").querySelector(".toolbar");
  const librarySearchBtn = $("btn-library-search");
  const LIBRARY_SEARCH_KEY = "coda.librarySearchOpen";
  let librarySearchOpen = localStorage.getItem(LIBRARY_SEARCH_KEY) === "1";
  let libraryTableMode = "tracks";

  function libraryFiltersMedia() {
    return window.matchMedia("(pointer: coarse), (max-width: 900px)");
  }

  function applyLibraryFilterState() {
    if (!librarySearchBtn) return;
    const ratingActive = ratingFilterEl && ratingFilterEl.value;
    const genreActive = genreFilterEl && genreFilterEl.value;
    librarySearchBtn.classList.toggle(
      "has-active-filters",
      Boolean(confidenceEl.value || ratingActive || genreActive)
    );
  }

  function applyLibrarySearchOpen() {
    if (libraryToolbar) libraryToolbar.classList.toggle("is-search-open", librarySearchOpen);
    if (!librarySearchBtn) return;
    librarySearchBtn.setAttribute("aria-expanded", librarySearchOpen ? "true" : "false");
    librarySearchBtn.textContent = librarySearchOpen ? "Hide Filters" : "Filters";
    applyLibraryFilterState();
  }

  function setLibrarySearchOpen(on) {
    librarySearchOpen = Boolean(on);
    localStorage.setItem(LIBRARY_SEARCH_KEY, librarySearchOpen ? "1" : "0");
    applyLibrarySearchOpen();
  }

  function closeLibraryFiltersAfterApply() {
    if (libraryFiltersMedia().matches) setLibrarySearchOpen(false);
    applyLibraryFilterState();
  }

  function visibleColumnCount() {
    return COLUMN_DEFS.reduce((n, c) => n + (columnPrefs[c.id] ? 1 : 0), 0);
  }

  function showAlbumArtistColumn() {
    return Boolean(searchEl.value.trim()) || !libraryView.artistId;
  }

  function libraryColumnCount(mode = libraryTableMode) {
    if (mode === "artists") return 4;
    if (mode === "albums") return showAlbumArtistColumn() ? 5 : 4;
    return Math.max(visibleColumnCount(), 1);
  }

  function setLibraryTableMode(mode) {
    libraryTableMode = mode;
    songsTable.dataset.mode = mode;
    const tracks = mode === "tracks";
    sortField.hidden = !tracks;
    if (ratingFilterField) ratingFilterField.hidden = !tracks;
    if (genreFilterField) genreFilterField.hidden = !tracks;
    columnsField.hidden = !tracks;
    if (!tracks) $("columns-menu").open = false;
    libraryToolbar.classList.toggle("browse-mode", !tracks);
    if (mode === "albums") {
      const showArtist = showAlbumArtistColumn();
      songsHeadRow.innerHTML = `
              <th data-col="art" aria-label="Cover"></th>
              <th data-col="album">Album</th>
              ${showArtist ? `<th data-col="artist">Artist</th>` : ""}
              <th data-col="tracks">Tracks</th>
              <th data-col="actions">Actions</th>`;
      return;
    }
    if (mode === "artists") {
      songsHeadRow.innerHTML = `
              <th data-col="artist">Artist</th>
              <th data-col="albums">Albums</th>
              <th data-col="tracks">Tracks</th>
              <th data-col="actions">Actions</th>`;
      return;
    }
    songsHeadRow.innerHTML = TRACK_HEAD_HTML;
    applyColumnVisibility();
  }

  function applyColumnVisibility() {
    if (libraryTableMode !== "tracks") return;
    document.querySelectorAll("#songs-table [data-col]").forEach((el) => {
      const col = el.getAttribute("data-col");
      el.classList.toggle("col-hidden", !columnPrefs[col]);
    });
  }

  function renderColumnsPanel() {
    const panel = $("columns-panel");
    panel.innerHTML = COLUMN_DEFS.map((c) => {
      const checked = columnPrefs[c.id] ? " checked" : "";
      return `<label><input type="checkbox" data-col-toggle="${c.id}"${checked} /> ${c.label}</label>`;
    }).join("");
  }

  function onColumnToggle(e) {
    const input = e.target.closest("[data-col-toggle]");
    if (!input) return;
    const col = input.getAttribute("data-col-toggle");
    const next = input.checked;

    if (
      !next &&
      (col === "artist" || col === "title") &&
      !columnPrefs[col === "artist" ? "title" : "artist"]
    ) {
      input.checked = true;
      return;
    }

    columnPrefs[col] = next;
    saveColumnPrefs();
    applyColumnVisibility();
  }

  function formatDisplay(s) {
    const fmt = (s.format || "").toUpperCase() || "—";
    if (s.bitrate_kbps) return `${fmt} · ${s.bitrate_kbps}k`;
    return fmt;
  }

  function clearLookupResult() {
    lookupResultEl.hidden = true;
    lookupResultEl.classList.remove("tone-success", "tone-warn", "tone-muted", "tone-error");
    lookupResultTitle.textContent = "";
    lookupResultDetail.textContent = "";
  }

  function showLookupResult({ title, detail = "", tone = "muted" } = {}) {
    lookupResultEl.classList.remove("tone-success", "tone-warn", "tone-muted", "tone-error");
    lookupResultEl.classList.add(`tone-${tone}`);
    lookupResultTitle.textContent = title || "";
    lookupResultDetail.textContent = detail || "";
    lookupResultEl.hidden = false;
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const total = Math.floor(seconds);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function resetScrubber() {
    scrubber.disabled = false;
    scrubber.max = "0";
    scrubber.value = "0";
    timeElapsed.textContent = "0:00";
    timeDuration.textContent = "0:00";
  }

  function houseLocationsLocked() {
    if (!outputIsRemote()) return false;
    return houseSelectionLocked || Boolean(playingId || currentYoutube);
  }

  function outputIsRemote() {
    return outputSelect.value === "up2stream";
  }

  function playbackPaused() {
    return outputIsRemote() ? isPaused : isPaused || player.paused;
  }

  function stopRemotePoll() {
    if (remotePollTimer) {
      clearInterval(remotePollTimer);
      remotePollTimer = null;
    }
  }

  function outputDestinationLabel() {
    if (!outputIsRemote()) return "Browser";
    const names = selectedDeviceNames();
    return names.length ? names.join(", ") : "House Location(s)";
  }

  function syncOutputDest() {
    const dest = $("output-dest");
    if (dest) dest.textContent = outputDestinationLabel();
  }

  function setDeviceReorderMode(on) {
    deviceReorderMode = Boolean(on);
    if (deviceReorderToggle) {
      deviceReorderToggle.setAttribute("aria-pressed", deviceReorderMode ? "true" : "false");
    }
    renderDevices();
  }

  function syncDeviceHeaderButtons() {
    const remote = outputIsRemote();
    const canReorder = remote && playerDevices.length >= 2;
    if (deviceReorderToggle) {
      deviceReorderToggle.hidden = !canReorder;
    }
    if (!canReorder && deviceReorderMode) {
      deviceReorderMode = false;
      if (deviceReorderToggle) deviceReorderToggle.setAttribute("aria-pressed", "false");
    }
    if (deviceAddToggle) {
      deviceAddToggle.hidden = !remote || !deviceAddForm.hidden;
    }
  }

  function readBrowserVolumePct() {
    const raw = localStorage.getItem(BROWSER_VOLUME_KEY);
    const n = raw == null ? 100 : Number(raw);
    if (!Number.isFinite(n)) return 100;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function applyBrowserVolume(pct) {
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    player.volume = v / 100;
    if (browserVolumeSlider) browserVolumeSlider.value = String(v);
  }

  function saveBrowserVolume(pct) {
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    localStorage.setItem(BROWSER_VOLUME_KEY, String(v));
    player.volume = v / 100;
    if (browserVolumeSlider) browserVolumeSlider.value = String(v);
  }

  function syncBrowserVolumeUi() {
    if (browserVolume) browserVolume.hidden = outputIsRemote();
  }

  function syncOutputUi() {
    const remote = outputIsRemote();
    up2DevicesWrap.hidden = !remote;
    up2Hint.hidden = !remote;
    if (!remote) {
      setDeviceAddOpen(false);
      setDeviceReorderMode(false);
    }
    syncDeviceHeaderButtons();
    syncOutputDest();
    syncBrowserVolumeUi();
  }

  function setSource(id, { focus = false } = {}) {
    const source = SOURCE_IDS.includes(id) ? id : "library";
    localStorage.setItem(SOURCE_STORAGE_KEY, source);
    SOURCE_IDS.forEach((name) => {
      const tab = $(`source-tab-${name}`);
      const panel = $(`${name}-panel`);
      const on = name === source;
      if (tab) {
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
        if (on && focus) tab.focus();
      }
      if (panel) panel.hidden = !on;
    });
  }

  function initSourceTabs() {
    setSource(localStorage.getItem(SOURCE_STORAGE_KEY) || "library");
    const tabs = $("source-tabs");
    if (!tabs) return;
    tabs.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-source]");
      if (!tab || !tabs.contains(tab)) return;
      setSource(tab.dataset.source);
    });
    tabs.addEventListener("keydown", (e) => {
      const tab = e.target.closest("[data-source]");
      if (!tab || !tabs.contains(tab)) return;
      const i = SOURCE_IDS.indexOf(tab.dataset.source);
      if (i < 0) return;
      let next = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % SOURCE_IDS.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + SOURCE_IDS.length) % SOURCE_IDS.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = SOURCE_IDS.length - 1;
      if (next < 0) return;
      e.preventDefault();
      setSource(SOURCE_IDS[next], { focus: true });
    });
  }

  function selectedDeviceNames() {
    return playerDevices.filter((d) => d.selected).map((d) => d.name);
  }

  function houseGroupJoinGraceActive() {
    return lastHouseGroupJoinAt > 0 && Date.now() - lastHouseGroupJoinAt < HOUSE_GROUP_JOIN_GRACE_MS;
  }

  function formatGroupMissingHint(data) {
    if (!data || !data.grouped || data.group_ready !== false) return null;
    const missing = data.group_missing || [];
    if (!missing.length) return null;
    const hostName =
      data.group_host_name || selectedDeviceNames().join(", ") || "speaker";
    if (houseGroupJoinGraceActive()) {
      return { text: `Joining ${missing.join(", ")}…`, isError: false };
    }
    return {
      text: `${missing.join(", ")} did not join ${hostName}. Allow those speakers to reach each other.`,
      isError: true,
    };
  }

  function checkedDevices() {
    return playerDevices.filter((d) => d.selected);
  }

  function syncHostDevice() {
    const selected = checkedDevices();
    return selected.find((d) => d.id === playerGroupHostId) || selected[0] || null;
  }

  function deviceVolume(device) {
    const vol = Number(device && device.volume);
    return Number.isFinite(vol) ? Math.round(vol) : null;
  }

  function syncGroupVolume() {
    const selected = checkedDevices();
    const show = selected.length >= 2;
    groupVolume.hidden = !show;
    if (!show || groupVolumeDragging) return;
    const vol = deviceVolume(syncHostDevice());
    const disabled = vol == null;
    groupVolumeSlider.disabled = disabled;
    groupVolumeDown.disabled = disabled;
    groupVolumeUp.disabled = disabled;
    if (vol == null) return;
    groupVolumeSlider.value = String(vol);
    groupVolumeValue.textContent = String(vol);
    groupVolumeAnchor = vol;
  }

  function deviceHasTone(device) {
    return Number.isFinite(Number(device && device.bass)) && Number.isFinite(Number(device && device.treble));
  }

  function toneSigned(raw) {
    const n = Math.round(Number(raw)) - 5;
    if (!Number.isFinite(n)) return "0";
    return n > 0 ? `+${n}` : String(n);
  }

  function toneBandHtml(device, band) {
    const raw = Math.max(0, Math.min(10, Math.round(Number(device[band]))));
    const label = band === "bass" ? "Bass" : "Treble";
    return `
      <div class="tone-band">
        <span class="tone-band-label">${label}</span>
        <button type="button" class="volume-nudge" data-action="tone-nudge" data-band="${band}" data-delta="-1" aria-label="Lower ${label}">−</button>
        <input type="range" class="volume-slider" data-action="tone-device" data-band="${band}" min="0" max="10" step="1" value="${raw}" aria-label="${label} for ${escapeHtml(device.name)}" />
        <button type="button" class="volume-nudge" data-action="tone-nudge" data-band="${band}" data-delta="1" aria-label="Raise ${label}">+</button>
        <span class="device-vol" data-tone-label="${band}">${toneSigned(raw)}</span>
      </div>`;
  }

  function tonePanelHtml(device) {
    const open = toneOpenIds.has(device.id) ? " open" : "";
    return `
      <details class="device-tone"${open}>
        <summary>Tone</summary>
        <div class="tone-bands">
          ${toneBandHtml(device, "bass")}
          ${toneBandHtml(device, "treble")}
        </div>
      </details>`;
  }

  function paintDeviceTone(id, band, value) {
    const row = up2DevicesEl.querySelector(`[data-device-id="${id}"]`);
    if (!row) return;
    const slider = row.querySelector(`[data-action='tone-device'][data-band='${band}']`);
    const label = row.querySelector(`[data-tone-label='${band}']`);
    if (slider) slider.value = String(value);
    if (label) label.textContent = toneSigned(value);
  }

  function queueDeviceToneSave(id, band, value) {
    const device = playerDevices.find((d) => d.id === id);
    if (device) device[band] = value;
    paintDeviceTone(id, band, value);
    const key = `${id}:${band}`;
    clearTimeout(toneSaveTimers[key]);
    toneSaveTimers[key] = setTimeout(() => {
      api("/api/player/tone", {
        method: "POST",
        body: JSON.stringify({ device_id: id, [band]: value }),
      }).catch((err) => setStatus(err.message, true));
    }, 120);
  }

  function nudgeDeviceTone(id, band, delta) {
    const device = playerDevices.find((d) => d.id === id);
    const current = device ? Number(device[band]) : NaN;
    const row = up2DevicesEl.querySelector(`[data-device-id="${id}"]`);
    const slider = row && row.querySelector(`[data-action='tone-device'][data-band='${band}']`);
    const from = Number.isFinite(current) ? current : Number(slider && slider.value);
    if (!Number.isFinite(from)) return;
    const next = Math.max(0, Math.min(10, Math.round(from) + delta));
    queueDeviceToneSave(id, band, next);
  }

  function deviceReorderHtml(index, count, name) {
    if (!deviceReorderMode || count < 2) return "";
    const upOff = index === 0 ? " disabled" : "";
    const downOff = index === count - 1 ? " disabled" : "";
    const label = escapeHtml(name);
    return `
      <div class="device-reorder" aria-label="Reorder ${label}">
        <button type="button" class="volume-nudge" data-action="move-device-up"${upOff} aria-label="Move ${label} up">↑</button>
        <button type="button" class="volume-nudge" data-action="move-device-down"${downOff} aria-label="Move ${label} down">↓</button>
      </div>`;
  }

  async function moveDevice(id, delta) {
    const i = playerDevices.findIndex((d) => d.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= playerDevices.length) return;
    const next = playerDevices.slice();
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
    playerDevices = next;
    renderDevices();
    try {
      await api("/api/player/devices/order", {
        method: "PUT",
        body: JSON.stringify({ ids: playerDevices.map((d) => d.id) }),
      });
      syncOutputDest();
    } catch (err) {
      await loadPlayerConfig();
      setStatus(err.message, true);
    }
  }

  function renderDevices() {
    syncGroupVolume();
    syncOutputDest();
    if (!playerDevices.length) {
      up2DevicesEl.innerHTML = `<p class="device-host">No speakers yet.</p>`;
      return;
    }
    const count = playerDevices.length;
    up2DevicesEl.innerHTML = playerDevices
      .map((d, index) => {
        if (editingDeviceId === d.id) {
          return `
            <div class="device-row" data-device-id="${d.id}">
              <form class="device-edit" data-action="save-device">
                <input name="name" value="${escapeHtml(d.name)}" required maxlength="40" aria-label="Speaker name" />
                <input name="note" value="${escapeHtml(d.note || "")}" maxlength="80" placeholder="Note (optional)" aria-label="Speaker note" />
                <input name="host" value="${escapeHtml(d.host)}" required aria-label="Speaker IP address" />
                <label class="device-yamaha">
                  <input type="checkbox" name="yamaha"${d.yamaha ? " checked" : ""} />
                  Attached to Yamaha receiver
                </label>
                <button type="submit" class="btn tiny">Save</button>
                <button type="button" class="btn tiny ghost" data-action="cancel-edit">Cancel</button>
              </form>
            </div>`;
        }
        const checked = d.selected ? " checked" : "";
        const vol = Number.isFinite(Number(d.volume)) ? Math.round(Number(d.volume)) : 50;
        const muteLabel = d.mute ? "Unmute" : "Mute";
        const note = String(d.note || "").trim();
        const errText = d.reachable === false ? (d.error || "unreachable") : "";
        const occ = d.occupied_by;
        const occLabel =
          occ && occ.profile_id !== profileId
            ? `In use: ${occ.name || occ.profile_id}`
            : "";
        const sub = [occLabel, note, errText].filter(Boolean).join(" · ");
        const subHtml = sub ? `<span class="device-host">${escapeHtml(sub)}</span>` : "";
        const occBlocked = Boolean(occ && occ.profile_id !== profileId);
        const selBlocked = houseLocationsLocked();
        let selectTitle = "";
        if (selBlocked) selectTitle = HOUSE_SELECTION_LOCK_HINT;
        else if (occBlocked) {
          selectTitle = occLabel
            ? `${occLabel.replace(/^In use: /, "")} is using this location`
            : "This location is in use";
        }
        const selectTitleAttr = selectTitle
          ? ` title="${escapeHtml(selectTitle)}"`
          : "";
        return `
          <div class="device-row" data-device-id="${d.id}">
            <div class="device-identity">
            ${deviceReorderHtml(index, count, d.name)}
            <label class="device-main"${selectTitleAttr}>
              <input type="checkbox" data-action="select-device"${checked}${selectTitleAttr}${occBlocked || selBlocked ? " disabled" : ""} />
              <span class="device-meta">
                <strong>${escapeHtml(d.name)}</strong>
                ${subHtml}
              </span>
            </label>
            </div>
            <div class="device-controls">
              <button type="button" class="btn tiny" data-action="mute-device">${muteLabel}</button>
              <button type="button" class="volume-nudge" data-action="volume-nudge" data-delta="-1" aria-label="Quieter">−</button>
              <input type="range" class="volume-slider" data-action="volume-device" min="0" max="100" value="${vol}" step="1" aria-label="Volume for ${escapeHtml(d.name)}" />
              <button type="button" class="volume-nudge" data-action="volume-nudge" data-delta="1" aria-label="Louder">+</button>
              <span class="device-vol">${vol}</span>
              <button type="button" class="btn tiny ghost" data-action="edit-device">Edit</button>
              <button type="button" class="btn tiny ghost" data-action="remove-device">Remove</button>
            </div>
            ${deviceHasTone(d) ? tonePanelHtml(d) : ""}
          </div>`;
      })
      .join("");
  }

  function applyDeviceUpdates(devices) {
    if (!Array.isArray(devices)) return;
    const incoming = Object.fromEntries(devices.map((d) => [d.id, d]));
    playerDevices = playerDevices.map((prev) => {
      const d = incoming[prev.id];
      if (!d) return prev;
      const next = { ...prev, ...d, selected: prev.selected };
      if (volumeDraggingId === prev.id) {
        next.volume = prev.volume;
        next.mute = prev.mute;
      } else if (groupVolumeDragging && prev.selected) {
        next.volume = prev.volume;
      }
      return next;
    });
    if (editingDeviceId) {
      syncGroupVolume();
      return;
    }
    renderDevices();
  }

  function applyRemoteSnapshot(data, song) {
    if (scrubbing) return;
    const duration =
      (data && data.duration_secs) ||
      remoteDurationSecs ||
      (song && song.duration_secs) ||
      0;
    if (Number.isFinite(duration) && duration > 0) {
      remoteDurationSecs = duration;
      scrubber.max = String(duration);
      timeDuration.textContent = formatTime(duration);
    }
    const pos = (data && data.position_secs) || 0;
    scrubber.value = String(pos);
    timeElapsed.textContent = formatTime(pos);
    if (playingId && song && song.id === playingId) {
      maybeRecordPlay(song, pos, duration);
    }
  }

  function updateScrubberFromPlayer() {
    if (currentStation || outputIsRemote() || scrubbing) return;
    const duration = player.duration;
    if (Number.isFinite(duration) && duration > 0) {
      scrubber.max = String(duration);
      timeDuration.textContent = formatTime(duration);
    }
    scrubber.value = String(player.currentTime || 0);
    timeElapsed.textContent = formatTime(player.currentTime || 0);
    const song = resolvePlayingSong();
    if (song) maybeRecordPlay(song, player.currentTime, player.duration);
  }

  function stopBrowserAudio() {
    player.pause();
    player.removeAttribute("src");
    player.load();
  }

  async function stopPlayback({ notifyDevice = true, ungroup = false } = {}) {
    playbackEpoch += 1;
    stopRadioNowPlaying();
    currentStation = null;
    currentYoutube = null;
    suppressQueueAdvance = true;
    stopRemotePoll();
    stopBrowserAudio();
    if (notifyDevice || ungroup) {
      try {
        await api("/api/player/stop", {
          method: "POST",
          body: JSON.stringify({ ungroup }),
        });
      } catch {
        /* device may already be idle */
      }
    }
    playingId = null;
    houseSelectionLocked = false;
    isPaused = false;
    scrubbing = false;
    remoteDurationSecs = 0;
    remotePlayStartedAt = 0;
    playLogged = false;
    playDurationKnown = false;
    setNowPlayingLabel(queue.length ? `${queue.length} queued` : "");
    $("btn-pause").textContent = "Pause";
    resetScrubber();
    renderQueue();
    playerBar.hidden = queue.length === 0;
    if (libraryTableMode === "tracks") renderRows();
    renderRadio();
    if (outputIsRemote()) renderDevices();
    suppressQueueAdvance = false;
    clearNowPlaying();
  }

  function showNowPlaying(song, { paused = false, clearStarting = true } = {}) {
    renderNowPlayingBox({
      title: song.title || "",
      album: song.album || "",
      year: song.year,
      artist: song.artist || "",
      artHtml: coverHtml(song.album_id, song.cover, "now"),
      library: true,
    });
    playerBar.hidden = false;
    if (playingId !== song.id) {
      playLogged = false;
      playDurationKnown = false;
    }
    playingId = song.id;
    isPaused = paused;
    scrubbing = false;
    resetScrubber();
    if (song.duration_secs) {
      remoteDurationSecs = song.duration_secs;
      scrubber.max = String(song.duration_secs);
      timeDuration.textContent = formatTime(song.duration_secs);
    }
    syncPauseButton();
    syncNowPlayingRating(songRating(song));
    hydrateSongRating(song);
    refreshNowPlayingHouseholdRatings(song.id).catch(() => {});
    if (libraryTableMode === "tracks") renderRows();
    renderQueue();
    placePlayerBar();
    saveNowPlaying();
    if (clearStarting) {
      clearPlayStarting();
      setStatus("");
    }
  }

  function queueItem(song) {
    return {
      id: song.id,
      artist: song.artist || "",
      title: song.title || "",
      album: song.album || "",
      year: song.year ?? null,
      album_id: song.album_id || null,
      cover: song.cover || null,
      duration_secs: song.duration_secs ?? null,
      rating: songRating(song),
    };
  }

  function songRating(song) {
    const r = song && song.rating;
    return r === "dislike" || r === "like" || r === "love" ? r : null;
  }

  function isDisliked(song) {
    return songRating(song) === "dislike";
  }

  function skipDislikedEnabled() {
    return localStorage.getItem(SKIP_DISLIKED_KEY) === "1";
  }

  function askWhereToPlayEnabled() {
    return localStorage.getItem(ASK_WHERE_KEY) === "1";
  }

  function showHouseholdRatingsEnabled() {
    return localStorage.getItem(SHOW_HOUSEHOLD_RATINGS_KEY) === "1";
  }

  function filterForPlayback(list) {
    if (!skipDislikedEnabled()) return list;
    return list.filter((s) => !isDisliked(s));
  }

  function filterQueueForPlayback(items, keepId) {
    if (!skipDislikedEnabled()) return items;
    return items.filter((item) => {
      if (item.id === keepId) return true;
      return !isDisliked(songFromQueueItem(item));
    });
  }

  function nextQueueIndex(from) {
    let i = from;
    while (i + 1 < queue.length) {
      i += 1;
      const item = queue[i];
      const song = songFromQueueItem(item);
      if (!skipDislikedEnabled() || !isDisliked(song)) return i;
    }
    return -1;
  }

  function ratingLabel(rating) {
    if (rating === "dislike") return "Dislike";
    if (rating === "like") return "Like";
    if (rating === "love") return "Love";
    return "—";
  }

  function householdRatingSentence(name, rating, { thisTrack = true } = {}) {
    const target = thisTrack ? "this track" : "this";
    if (rating === "dislike") return `${name} disliked ${target}`;
    if (rating === "like") return `${name} liked ${target}`;
    if (rating === "love") return `${name} loved ${target}`;
    return "";
  }

  function formatOthersRatingsLine(household) {
    if (!Array.isArray(household) || !household.length) return "";
    const others = household.filter((row) => row.profile_id !== profileId);
    const parts = others.map((row) => householdRatingSentence(row.name, row.rating));
    return parts.filter(Boolean).join(" · ");
  }

  function paintHouseholdRatingsEl(el, text) {
    if (!el) return;
    if (!text) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = text;
  }

  async function fetchHouseholdRatings(songId) {
    if (!songId) return { household: [] };
    if (householdRatingsCache.has(songId)) return householdRatingsCache.get(songId);
    const data = await api(`/api/songs/${encodeURIComponent(songId)}/ratings`);
    householdRatingsCache.set(songId, data);
    return data;
  }

  function invalidateHouseholdRatingsCache(songId) {
    if (songId) householdRatingsCache.delete(songId);
  }

  async function refreshNowPlayingHouseholdRatings(songId) {
    if (!showHouseholdRatingsEnabled()) {
      paintHouseholdRatingsEl(nowBoxRatingsOthers, "");
      return;
    }
    if (!songId || currentStation || currentYoutube) {
      paintHouseholdRatingsEl(nowBoxRatingsOthers, "");
      return;
    }
    try {
      const data = await fetchHouseholdRatings(songId);
      paintHouseholdRatingsEl(nowBoxRatingsOthers, formatOthersRatingsLine(data.household));
    } catch {
      paintHouseholdRatingsEl(nowBoxRatingsOthers, "");
    }
  }

  async function refreshEditHouseholdRatings(songId) {
    if (!editHouseholdRatings || !songId) return;
    if (!showHouseholdRatingsEnabled()) {
      paintHouseholdRatingsEl(editHouseholdRatings, "");
      return;
    }
    try {
      const data = await fetchHouseholdRatings(songId);
      const lines = (data.household || []).map((row) =>
        householdRatingSentence(row.name, row.rating, { thisTrack: false })
      );
      if (!lines.filter(Boolean).length) {
        paintHouseholdRatingsEl(editHouseholdRatings, "");
        return;
      }
      paintHouseholdRatingsEl(editHouseholdRatings, lines.filter(Boolean).join(" · "));
    } catch {
      paintHouseholdRatingsEl(editHouseholdRatings, "");
    }
  }

  function syncNowPlayingRating(rating) {
    if (!nowBoxRating) return;
    const show = Boolean(playingId) && !currentStation && !currentYoutube;
    nowBoxRating.hidden = !show;
    if (!show) return;
    nowBoxRating.querySelectorAll("[data-rating]").forEach((btn) => {
      const value = btn.dataset.rating;
      const on = value ? value === rating : !rating;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function updateSongRatingLocal(songId, rating) {
    const idx = songs.findIndex((s) => s.id === songId);
    if (idx >= 0) songs[idx] = { ...songs[idx], rating: rating || null };
    queue.forEach((item) => {
      if (item.id === songId) item.rating = rating || null;
    });
    saveQueue();
    if (playingId === songId) syncNowPlayingRating(rating);
    if (libraryTableMode === "tracks") renderRows();
    invalidateHouseholdRatingsCache(songId);
    if (playingId === songId) refreshNowPlayingHouseholdRatings(songId).catch(() => {});
    if (editingId === songId) refreshEditHouseholdRatings(songId).catch(() => {});
  }

  async function setSongRating(songId, rating) {
    const updated = await api(`/api/songs/${encodeURIComponent(songId)}/rating`, {
      method: "PUT",
      body: JSON.stringify({ rating: rating || null }),
    });
    const id = updated.id || songId;
    updateSongRatingLocal(id, updated.rating || null);
    if (id !== songId) updateSongRatingLocal(songId, null);
    invalidateHouseholdRatingsCache(songId);
    if (playingId === songId) refreshNowPlayingHouseholdRatings(songId).catch(() => {});
    if (editingId === songId) refreshEditHouseholdRatings(songId).catch(() => {});
    return updated;
  }

  function hydrateSongRating(song) {
    if (!song?.id || songRating(song)) return;
    const songId = song.id;
    api(`/api/songs/${encodeURIComponent(songId)}`)
      .then((data) => {
        const rating = data.rating || null;
        if (!rating || playingId !== songId) return;
        updateSongRatingLocal(songId, rating);
      })
      .catch(() => {});
  }

  function songFromQueueItem(item) {
    const fromList = songById(item.id);
    const rating = songRating(fromList) ?? songRating(item);
    if (fromList) {
      if (rating && rating !== songRating(fromList)) return { ...fromList, rating };
      return fromList;
    }
    return {
      id: item.id,
      artist: item.artist,
      title: item.title,
      album: item.album || "",
      year: item.year ?? null,
      album_id: item.album_id || null,
      cover: item.cover || null,
      duration_secs: item.duration_secs ?? null,
      rating: rating || null,
    };
  }

  function resolvePlayingSong() {
    if (!playingId) return null;
    const fromList = songById(playingId);
    if (fromList) return fromList;
    const queued = queue.find((item) => item.id === playingId);
    if (queued) return songFromQueueItem(queued);
    if (queueIndex >= 0 && queue[queueIndex] && queue[queueIndex].id === playingId) {
      return songFromQueueItem(queue[queueIndex]);
    }
    const duration =
      remoteDurationSecs ||
      (Number.isFinite(player.duration) && player.duration > 0 ? player.duration : null);
    return { id: playingId, duration_secs: duration };
  }

  function nowBoxArtSrc() {
    const img = nowBoxArt && nowBoxArt.querySelector("img");
    return img ? img.getAttribute("src") || "" : "";
  }

  function saveNowPlaying() {
    const active = Boolean(playingId || currentStation || currentYoutube) && nowBox && !nowBox.hidden;
    try {
      if (!active) {
        localStorage.setItem(NOW_PLAYING_KEY, JSON.stringify({ active: false }));
        return;
      }
      if (currentYoutube) {
        localStorage.setItem(
          NOW_PLAYING_KEY,
          JSON.stringify({
            active: true,
            kind: "youtube",
            video: {
              id: currentYoutube.id,
              title: currentYoutube.title,
              channel: currentYoutube.channel || "",
              duration_secs: currentYoutube.duration_secs,
              speakerStream: Boolean(currentYoutube.speakerStream),
              streamStart: currentYoutube.streamStart || 0,
              url: currentYoutube.url || "",
            },
          })
        );
        return;
      }
      if (currentStation) {
        localStorage.setItem(
          NOW_PLAYING_KEY,
          JSON.stringify({
            active: true,
            kind: "radio",
            station: {
              id: currentStation.id || currentStation.stationuuid || "",
              name: currentStation.name || "",
              stream_url: currentStation.stream_url || "",
              stationuuid: currentStation.stationuuid || null,
              hls: Boolean(currentStation.hls),
            },
            card: {
              title: nowBoxTitle.textContent || currentStation.name || "",
              album: nowBoxAlbum.textContent || "",
              year: nowBoxYear.textContent || "",
              artist: nowBoxArtist.textContent || "",
              kicker: nowBoxKicker ? nowBoxKicker.textContent : "",
              art: nowBoxArtSrc(),
              lookup: Boolean(radioNowQuery),
            },
          })
        );
        return;
      }
      localStorage.setItem(
        NOW_PLAYING_KEY,
        JSON.stringify({
          active: true,
          kind: "library",
          songId: playingId,
          duration_secs: remoteDurationSecs || null,
        })
      );
    } catch {
      /* storage full; session restore is best-effort */
    }
  }

  function clearNowPlaying() {
    try {
      localStorage.setItem(NOW_PLAYING_KEY, JSON.stringify({ active: false }));
    } catch {
      /* ignore */
    }
  }

  function loadNowPlaying() {
    try {
      const raw = JSON.parse(localStorage.getItem(NOW_PLAYING_KEY) || "null");
      if (!raw || raw.active !== true) return null;
      return raw;
    } catch {
      return null;
    }
  }

  function applyServerQueueState(data) {
    const items = data && Array.isArray(data.items) ? data.items : [];
    queue = items.filter((item) => item && item.id);
    const index = Number(data && data.index);
    queueIndex = Number.isInteger(index) && index >= 0 && index < queue.length ? index : queue.length ? 0 : -1;
    queueRevision = Number(data && data.revision);
    if (!Number.isFinite(queueRevision) || queueRevision < 0) queueRevision = 0;
    try {
      localStorage.setItem(queueStorageKey(), JSON.stringify({ items: queue, index: queueIndex }));
    } catch {
      /* storage full; the queue still works for this page view */
    }
  }

  function loadQueue() {
    try {
      const raw = JSON.parse(localStorage.getItem(queueStorageKey()) || "null");
      applyServerQueueState(raw || { items: [], index: -1, revision: 0 });
    } catch {
      queue = [];
      queueIndex = -1;
      queueRevision = 0;
    }
  }

  async function loadQueueFromServer() {
    let localBackup = null;
    try {
      localBackup = JSON.parse(localStorage.getItem(queueStorageKey()) || "null");
    } catch {
      localBackup = null;
    }
    try {
      const data = await api("/api/player/library-queue");
      const serverEmpty = !(data.items && data.items.length);
      const localItems =
        localBackup && Array.isArray(localBackup.items)
          ? localBackup.items.filter((item) => item && item.id)
          : [];
      if (serverEmpty && localItems.length) {
        const index = Number(localBackup && localBackup.index);
        applyServerQueueState({
          items: localItems,
          index: Number.isInteger(index) ? index : -1,
          revision: data.revision,
        });
        await syncQueueToServer();
        return;
      }
      applyServerQueueState(data);
    } catch {
      loadQueue();
      if (queue.length) {
        ensureQueueSynced();
      }
    }
  }

  async function ensureQueueSynced() {
    if (queueSyncInFlight) {
      queueNeedsSync = true;
      return;
    }
    queueSyncInFlight = true;
    try {
      do {
        queueNeedsSync = false;
        await syncQueueToServer();
      } while (queueNeedsSync);
    } catch {
      /* offline or server unavailable */
    } finally {
      queueSyncInFlight = false;
    }
  }

  function flushQueueKeepalive() {
    try {
      fetch("/api/player/library-queue", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...profileHeaders() },
        body: JSON.stringify({ items: queue, index: queueIndex, revision: queueRevision }),
        keepalive: true,
      });
    } catch {
      /* tab closing */
    }
  }

  function saveQueue() {
    try {
      localStorage.setItem(queueStorageKey(), JSON.stringify({ items: queue, index: queueIndex }));
    } catch {
      /* storage full; the queue still works for this page view */
    }
    ensureQueueSynced();
  }

  async function syncQueueToServer() {
    const res = await fetch("/api/player/library-queue", {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...profileHeaders() },
      body: JSON.stringify({ items: queue, index: queueIndex, revision: queueRevision }),
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      return;
    }
    if (res.ok && data) {
      queueRevision = data.revision;
      return;
    }
    if (res.status === 409 && data && data.detail && typeof data.detail === "object") {
      const d = data.detail;
      // The server also bumps the revision when a house play moves its index,
      // so a conflict can carry an older index than the one we just moved to.
      // Keep our current song and re-push it on the fresh revision.
      const localIndex = queueIndex;
      const localCurrentId = queue[localIndex] ? queue[localIndex].id : null;
      applyServerQueueState({
        items: d.items,
        index: d.index,
        revision: d.revision,
      });
      if (localCurrentId) {
        const keep =
          queue[localIndex] && queue[localIndex].id === localCurrentId
            ? localIndex
            : queue.findIndex((item) => item.id === localCurrentId);
        if (keep >= 0 && keep !== queueIndex) {
          queueIndex = keep;
          try {
            localStorage.setItem(queueStorageKey(), JSON.stringify({ items: queue, index: queueIndex }));
          } catch {
            /* storage full; the queue still works for this page view */
          }
          queueNeedsSync = true;
        }
      }
      renderQueue();
    }
  }

  function syncQueueToggleLabel() {
    if (!queueToggle || !queueToggleCount || !queueToggleAction) return;
    if (!queue.length) {
      queueToggleCount.textContent = "Queue";
      queueToggleAction.textContent = "";
      queueToggle.removeAttribute("aria-label");
      return;
    }
    const count = `${queue.length} in queue`;
    const action = queueCollapsed ? "Show queue" : "Hide queue";
    queueToggleCount.textContent = count;
    queueToggleAction.textContent = ` · ${action}`;
    queueToggle.setAttribute("aria-label", `${count}, ${action.toLowerCase()}`);
  }

  function applyQueueCollapsed() {
    queuePanel.classList.toggle("is-collapsed", queueCollapsed);
    queueToggle.setAttribute("aria-expanded", queueCollapsed ? "false" : "true");
    queueToggle.title = queueCollapsed ? "Show queue" : "Hide queue";
    syncQueueToggleLabel();
  }

  function setQueueCollapsed(on) {
    queueCollapsed = on;
    localStorage.setItem(QUEUE_COLLAPSED_KEY, on ? "1" : "0");
    applyQueueCollapsed();
    if (!on) scrollQueueToCurrent({ smooth: false });
  }

  let lastScrolledQueueKey = null;

  /** Scroll the queue list (not the page) so the current song sits at the top. */
  function scrollQueueToCurrent({ smooth = true } = {}) {
    if (queueCollapsed || queuePanel.hidden) return;
    const row = queueList.querySelector(".queue-item.is-current");
    if (!row) return;
    const offset = row.getBoundingClientRect().top - queueList.getBoundingClientRect().top;
    queueList.scrollTo({
      top: Math.max(0, queueList.scrollTop + offset),
      behavior: smooth ? "smooth" : "auto",
    });
  }

  function renderQueue() {
    if (!queue.length) {
      queuePanel.hidden = true;
      queueList.replaceChildren();
      syncQueueToggleLabel();
      return;
    }
    queuePanel.hidden = false;
    applyQueueCollapsed();
    queueList.innerHTML = queue
      .map((item, i) => {
        const current = i === queueIndex ? " is-current" : "";
        return `
          <li class="queue-item${current}" data-queue-index="${i}">
            <button type="button" class="queue-play" data-action="play-queue">${escapeHtml(item.artist)} — ${escapeHtml(item.title)}</button>
            <button type="button" class="btn tiny" data-action="remove-queue" title="Remove from queue">×</button>
          </li>`;
      })
      .join("");
    const current = queue[queueIndex];
    const key = current ? `${queueIndex}:${current.id}` : null;
    if (key !== lastScrolledQueueKey) {
      lastScrolledQueueKey = key;
      scrollQueueToCurrent();
    }
  }

  /** True while a song from the queue is the active playback (playing or paused). */
  function queueIsPlaying() {
    return Boolean(
      playingId &&
        queueActivated &&
        !currentStation &&
        !currentYoutube &&
        outputIsChosen() &&
        queue.some((item) => item.id === playingId)
    );
  }

  function remainingQueueItems() {
    if (!queue.length) {
      if (!playingId) return [];
      const song = songById(playingId);
      return [song ? queueItem(song) : queueItem({ id: playingId })];
    }
    const from = queueIndex >= 0 ? queueIndex : 0;
    return queue.slice(from).map((item) => queueItem(item));
  }

  function remainingQueueIds() {
    return remainingQueueItems().map((item) => item.id);
  }

  function remainingIdsMatch(serverIds) {
    if (!Array.isArray(serverIds) || !serverIds.length) return false;
    const local = remainingQueueIds();
    return local.length === serverIds.length && local.every((id, i) => id === serverIds[i]);
  }

  function syncHouseQueue() {
    if (!outputIsRemote() || !playingId) return;
    const items = filterQueueForPlayback(remainingQueueItems(), playingId);
    api("/api/player/queue", {
      method: "POST",
      body: JSON.stringify({ song_ids: items.map((item) => item.id), items }),
    }).catch(() => {});
  }

  function applyPlaybackSong(songId) {
    if (!songId) return false;
    const idx = queue.findIndex((item) => item.id === songId);
    if (idx < 0) return false;
    const changed = idx !== queueIndex || playingId !== songId;
    queueIndex = idx;
    queueActivated = true;
    if (changed) saveQueue();
    showNowPlaying(songFromQueueItem(queue[idx]));
    return true;
  }

  function serverRemainingItems(songId, remainingIds, queueItems) {
    const fromItems = Array.isArray(queueItems)
      ? queueItems.filter((item) => item && item.id).map((item) => queueItem(item))
      : [];
    if (fromItems.length) {
      if (songId && fromItems[0].id !== songId) {
        const idx = fromItems.findIndex((item) => item.id === songId);
        return idx >= 0
          ? fromItems.slice(idx)
          : [queueItem({ id: songId }), ...fromItems.filter((item) => item.id !== songId)];
      }
      return fromItems;
    }
    const raw = Array.isArray(remainingIds) ? remainingIds.filter(Boolean) : [];
    const ids = raw.length
      ? raw[0] === songId || !songId
        ? raw
        : [songId, ...raw.filter((id) => id !== songId)]
      : songId
        ? [songId]
        : [];
    return ids.map((id) => {
      const existing = queue.find((item) => item.id === id);
      if (existing) return queueItem(existing);
      const fromLib = songById(id);
      return fromLib ? queueItem(fromLib) : queueItem({ id, title: id });
    });
  }

  async function hydrateQueueItems(items) {
    for (const item of items) {
      if (item.title || item.artist) continue;
      const fromLib = songById(item.id);
      if (fromLib) {
        Object.assign(item, queueItem(fromLib));
        continue;
      }
      try {
        const song = await api(`/api/songs/${encodeURIComponent(item.id)}`);
        Object.assign(item, queueItem(song));
      } catch {
        /* leave placeholder */
      }
    }
  }

  async function adoptHouseQueue(songId, remainingIds, queueItems) {
    const serverItems = serverRemainingItems(songId, remainingIds, queueItems);
    const serverIds = serverItems.map((item) => item.id);
    if (songId && queue.length) {
      const idx = queue.findIndex((item) => item.id === songId);
      if (idx >= 0) {
        await hydrateQueueItems(queue);
        if (idx !== queueIndex) {
          queueIndex = idx;
          saveQueue();
        }
        renderQueue();
        return applyPlaybackSong(songId);
      }
    }
    if (songId && remainingIdsMatch(serverIds) && applyPlaybackSong(songId)) return true;
    if (!serverItems.length) return applyPlaybackSong(songId);
    await hydrateQueueItems(serverItems);
    queue = serverItems;
    queueIndex = 0;
    queueActivated = true;
    saveQueue();
    renderQueue();
    return applyPlaybackSong(songId) || Boolean(serverItems[0] && (showNowPlaying(songFromQueueItem(serverItems[0])), true));
  }

  async function applyOutputQuietly(value) {
    outputSelect.value = value === "up2stream" ? "up2stream" : "browser";
    localStorage.setItem(OUTPUT_STORAGE_KEY, outputSelect.value);
    lastOutput = outputSelect.value;
    syncOutputUi();
    if (outputIsRemote()) await loadPlayerConfig();
  }

  async function selectHouseOutputQuietly() {
    if (outputIsRemote()) return;
    await applyOutputQuietly("up2stream");
  }

  function outputIsChosen() {
    const saved = localStorage.getItem(OUTPUT_STORAGE_KEY);
    return saved === "browser" || saved === "up2stream";
  }

  const playWhereDialog = $("play-where-dialog");
  const playWhereForm = $("play-where-form");
  const playWhereRooms = $("play-where-rooms");
  const playWhereNote = $("play-where-note");
  const playWhereError = $("play-where-error");
  const playWhereHouseChoice = $("play-where-house-choice");
  const playWhereConfirm = $("play-where-confirm");
  let playWhereResolver = null;
  let playWhereDevicesLoading = false;
  let playWhereDevicesLoad = null;
  let playStartingSongId = null;

  function playWhereDest() {
    const picked = playWhereForm && playWhereForm.querySelector('input[name="play-where"]:checked');
    return picked ? picked.value : "browser";
  }

  function showPlayWhereError(message) {
    if (!playWhereError) return;
    playWhereError.hidden = !message;
    playWhereError.textContent = message || "";
    playWhereError.classList.toggle("is-error", Boolean(message));
  }

  function syncPlayWhereConfirm() {
    if (!playWhereConfirm) return;
    if (playWhereDevicesLoading && playWhereDest() === "up2stream") {
      playWhereConfirm.disabled = true;
      return;
    }
    playWhereConfirm.disabled = false;
  }

  function renderPlayWhereRooms() {
    if (!playWhereRooms) return;
    if (playWhereDevicesLoading) {
      playWhereRooms.innerHTML =
        `<p class="dialog-song" role="status">Loading house locations…</p>`;
      return;
    }
    if (!playerDevices.length) {
      playWhereRooms.innerHTML = `<p class="device-host">Add a house location from Send to.</p>`;
      return;
    }
    playWhereRooms.innerHTML = playerDevices
      .map((d) => {
        const occ = d.occupied_by;
        const blocked = Boolean(occ && occ.profile_id !== profileId);
        const occHint =
          blocked && occ.name ? ` (${occ.name})` : blocked ? " (in use)" : "";
        return `
          <label class="play-where-room">
            <input type="checkbox" data-room-id="${d.id}"${d.selected ? " checked" : ""}${blocked ? " disabled" : ""} />
            <span>${escapeHtml(d.name)}${escapeHtml(occHint)}</span>
          </label>`;
      })
      .join("");
  }

  function syncPlayWhereUi() {
    const house = playWhereDest() === "up2stream";
    if (playWhereRooms) playWhereRooms.hidden = !house;
    showPlayWhereError("");
    syncPlayWhereConfirm();
  }

  function closePlayWhere(result) {
    const resolve = playWhereResolver;
    playWhereResolver = null;
    if (playWhereDialog && playWhereDialog.open) playWhereDialog.close();
    if (resolve) resolve(result);
  }

  async function confirmPlayWhere() {
    const dest = playWhereDest();
    if (dest === "up2stream" && playWhereDevicesLoad) {
      try {
        await playWhereDevicesLoad;
      } catch {
        /* use whatever is cached */
      }
    }
    if (dest === "up2stream") {
      const houseRadio = playWhereForm && playWhereForm.querySelector('input[name="play-where"][value="up2stream"]');
      if (houseRadio && houseRadio.disabled) {
        showPlayWhereError(playWhereNote && playWhereNote.textContent ? playWhereNote.textContent : "This can only play on this device");
        return false;
      }
      if (!playerDevices.length) {
        showPlayWhereError("Add a house location");
        return false;
      }
      const ids = [...playWhereRooms.querySelectorAll("[data-room-id]:checked")].map((el) => el.dataset.roomId);
      if (!ids.length) {
        showPlayWhereError("Select at least one house location");
        return false;
      }
      playerDevices.forEach((d) => {
        d.selected = ids.includes(d.id);
      });
      await persistSelection();
      renderDevices();
    }
    await applyOutputQuietly(dest);
    return true;
  }

  function showPlayWhereDialog({ houseDisabled = false, houseReason = "" } = {}) {
    if (!playWhereDialog || !playWhereForm) return Promise.resolve(false);
    if (playWhereResolver) {
      return new Promise((resolve) => {
        const previous = playWhereResolver;
        playWhereResolver = (result) => {
          previous(result);
          resolve(result);
        };
      });
    }
    return new Promise((resolve) => {
      playWhereResolver = resolve;
      const browserRadio = playWhereForm.querySelector('input[name="play-where"][value="browser"]');
      const houseRadio = playWhereForm.querySelector('input[name="play-where"][value="up2stream"]');
      const preferHouse = outputSelect && outputSelect.value === "up2stream" && !houseDisabled;
      if (browserRadio) browserRadio.checked = !preferHouse;
      if (houseRadio) {
        houseRadio.disabled = Boolean(houseDisabled);
        houseRadio.checked = Boolean(preferHouse);
      }
      if (playWhereHouseChoice) {
        playWhereHouseChoice.classList.toggle("is-disabled", Boolean(houseDisabled));
        playWhereHouseChoice.setAttribute("aria-disabled", houseDisabled ? "true" : "false");
      }
      if (playWhereNote) {
        playWhereNote.hidden = !houseDisabled;
        playWhereNote.textContent = houseDisabled ? houseReason || "This can only play on this device" : "";
        playWhereNote.classList.remove("is-error");
      }
      renderPlayWhereRooms();
      syncPlayWhereUi();
      syncPlayWhereConfirm();
      playWhereDialog.showModal();
    });
  }

  async function ensureOutputChosen(opts = {}) {
    if (!askWhereToPlayEnabled() && outputIsChosen()) return true;
    playWhereDevicesLoading = true;
    playWhereDevicesLoad = loadPlayerConfig()
      .catch(() => {
        /* rooms can still be chosen from whatever is cached */
      })
      .finally(() => {
        playWhereDevicesLoading = false;
        playWhereDevicesLoad = null;
        if (playWhereDialog && playWhereDialog.open) {
          renderPlayWhereRooms();
          syncPlayWhereUi();
        }
      });
    return showPlayWhereDialog(opts);
  }

  if (playWhereForm) {
    playWhereForm.addEventListener("change", (e) => {
      if (e.target && e.target.name === "play-where") syncPlayWhereUi();
      else showPlayWhereError("");
    });
    playWhereForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (playWhereConfirm) playWhereConfirm.disabled = true;
      try {
        if (await confirmPlayWhere()) closePlayWhere(true);
      } catch (err) {
        showPlayWhereError(err.message);
      } finally {
        syncPlayWhereConfirm();
      }
    });
  }
  if ($("play-where-cancel")) {
    $("play-where-cancel").addEventListener("click", () => closePlayWhere(false));
  }
  if (playWhereDialog) {
    playWhereDialog.addEventListener("close", () => {
      if (playWhereResolver) closePlayWhere(false);
    });
    playWhereDialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      closePlayWhere(false);
    });
  }

  function enqueue(song) {
    enqueueMany([song]);
  }

  function enqueueMany(list) {
    if (!list.length) return;
    queue.push(...list.map(queueItem));
    if (queueIndex < 0) queueIndex = 0;
    saveQueue();
    renderQueue();
    if (!playingId) setNowPlayingLabel(`${queue.length} queued`);
    playerBar.hidden = false;
    syncHouseQueue();
  }

  function placeInQueue(song) {
    if (!queue.length) {
      queue = [queueItem(song)];
      queueIndex = 0;
      return;
    }
    const from = queueIndex >= 0 ? queueIndex : 0;
    let spot = queue.findIndex((item, i) => item.id === song.id && i >= from);
    if (spot < 0) spot = queue.findIndex((item) => item.id === song.id);
    if (spot >= 0) {
      queueIndex = spot;
      return;
    }
    const at = queueIndex >= 0 && queueIndex <= queue.length ? queueIndex : 0;
    queue.splice(at, 0, queueItem(song));
    queueIndex = at;
  }

  async function playSong(song) {
    const epoch = playbackEpoch;
    playLogged = false;
    playDurationKnown = false;
    stopRadioNowPlaying();
    currentStation = null;
    currentYoutube = null;
    renderRadio();
    suppressQueueAdvance = true;
    queueActivated = true;
    try {
      if (outputIsRemote()) {
        setPlayStarting({
          songId: song.id,
          message:
            selectedDeviceNames().length > 1 ? "Joining speakers…" : "Starting playback…",
        });
        await playOnDevice(song);
      } else {
        setPlayStarting({ songId: song.id, message: "Loading track…" });
        stopRemotePoll();
        player.src = `/api/media/${song.id}`;
        showNowPlaying(song, { clearStarting: false });
        await player.play();
        clearPlayStarting();
        setStatus("");
      }
    } catch (err) {
      clearPlayStarting();
      throw err;
    } finally {
      if (epoch === playbackEpoch) suppressQueueAdvance = false;
    }
  }

  function playDurationSecs(song, ...candidates) {
    const vals = [song?.duration_secs, remoteDurationSecs, ...candidates];
    for (const v of vals) {
      const n = Number(v);
      if (Number.isFinite(n) && n > 0) return n;
    }
    return 0;
  }

  function maybeRecordPlay(song, positionSecs, durationHint) {
    if (!song?.id || playLogged) return;
    const pos = Number(positionSecs);
    if (!Number.isFinite(pos) || pos < 0) return;
    const duration = playDurationSecs(song, durationHint);
    if (duration > 0) {
      playDurationKnown = true;
      if (pos >= duration * PLAY_LOG_THRESHOLD) {
        playLogged = true;
        notePlay(song);
      }
    }
  }

  function recordPlayOnEndedFallback(song) {
    if (!song?.id || playLogged || playDurationKnown) return;
    playLogged = true;
    notePlay(song);
  }

  function notePlay(song) {
    if (!song?.id) return;
    api("/api/plays", {
      method: "POST",
      body: JSON.stringify({ song_id: song.id }),
    }).catch(() => {});
  }

  async function beginSong(song) {
    setPlayStarting({ songId: song.id });
    try {
      const withinQueue = queueIsPlaying() && queue.some((item) => item.id === song.id);
      if (!withinQueue && !(await ensureOutputChosen())) {
        clearPlayStarting();
        return;
      }
      placeInQueue(song);
      saveQueue();
      renderQueue();
      await playSong(song);
    } catch (err) {
      clearPlayStarting();
      throw err;
    }
  }

  async function advanceQueue() {
    if (queueAdvancing || suppressQueueAdvance) return;
    const startHere = !playingId && !queueActivated && queueIndex >= 0 && queueIndex < queue.length;
    if (!startHere) {
      const next = nextQueueIndex(queueIndex);
      if (next < 0) {
        if (playingId) {
          await stopPlayback();
          setStatus("Playback finished");
        } else {
          setStatus("End of queue");
        }
        return;
      }
      queueIndex = next;
    } else if (skipDislikedEnabled()) {
      while (
        queueIndex >= 0 &&
        queueIndex < queue.length &&
        isDisliked(songFromQueueItem(queue[queueIndex]))
      ) {
        queueIndex = nextQueueIndex(queueIndex);
      }
      if (queueIndex < 0 || queueIndex >= queue.length) {
        setStatus("End of queue");
        return;
      }
    }
    saveQueue();
    queueAdvancing = true;
    try {
      await playSong(songFromQueueItem(queue[queueIndex]));
    } catch (err) {
      clearPlayStarting();
      setStatus(err.message, true);
    } finally {
      queueAdvancing = false;
    }
  }

  const ROW_ICONS = {
    play: '<path class="fill" d="M8 5.5v13l10.5-6.5z" />',
    pause: '<path class="fill" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />',
    shuffle:
      '<path d="M4 7h3.5c2 0 3 1 4.5 3.5S14.5 17 16.5 17H20M4 17h3.5c1.4 0 2.3-.5 3.1-1.5M13.4 8.5c.8-1 1.7-1.5 3.1-1.5H20" /><path d="M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5" />',
    queue: '<path d="M4 6h11M4 11h11M4 16h7" /><path d="M18 13v7M14.5 16.5h7" />',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" />',
    busy: '<circle class="fill" cx="6" cy="12" r="1.6" /><circle class="fill" cx="12" cy="12" r="1.6" /><circle class="fill" cx="18" cy="12" r="1.6" />',
  };

  function rowIconSvg(icon) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${ROW_ICONS[icon]}</svg>`;
  }

  /** Icon-only row action; label doubles as tooltip and accessible name. */
  function rowIconButton(action, icon, label, id = "") {
    const idAttr = id ? ` data-id="${id}"` : "";
    const primary = icon === "play" || icon === "pause" ? " primary" : "";
    return `<button type="button" class="icon-action${primary}" data-action="${action}"${idAttr} title="${label}" aria-label="${label}">${rowIconSvg(icon)}</button>`;
  }

  function setRowPlayButton(btn, paused) {
    const label = paused ? "Play" : "Pause";
    btn.dataset.action = paused ? "play" : "pause";
    btn.title = label;
    btn.setAttribute("aria-label", label);
    btn.innerHTML = rowIconSvg(paused ? "play" : "pause");
  }

  async function playListed(shuffle, source = songs) {
    if (!source.length) {
      setStatus("No songs to play");
      return;
    }
    if (!(await ensureOutputChosen())) return;
    const items = filterForPlayback(source).map(queueItem);
    if (!items.length) {
      setStatus(
        skipDislikedEnabled()
          ? "No playable songs (your disliked tracks are skipped)"
          : "No songs to play"
      );
      return;
    }
    if (shuffle) {
      for (let i = items.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const swap = items[i];
        items[i] = items[j];
        items[j] = swap;
      }
    }
    queue = items;
    queueIndex = 0;
    saveQueue();
    renderQueue();
    try {
      await playSong(songFromQueueItem(queue[0]));
    } catch (err) {
      clearPlayStarting();
      setStatus(err.message, true);
    }
  }

  async function playCollection(params, shuffle) {
    setStatus("Loading…");
    if (skipDislikedEnabled()) params.set("exclude_disliked", "1");
    const data = await api(`/api/songs?${params.toString()}`);
    const list = data.songs || [];
    await playListed(shuffle, list);
    if (list.length) {
      const label = shuffle ? "Shuffled" : "Playing";
      setStatus(`${label} ${list.length} song${list.length === 1 ? "" : "s"}`);
    }
  }

  async function queueCollection(params) {
    setStatus("Loading…");
    if (skipDislikedEnabled()) params.set("exclude_disliked", "1");
    const data = await api(`/api/songs?${params.toString()}`);
    const list = filterForPlayback(data.songs || []);
    if (!list.length) {
      setStatus("No songs to queue");
      return;
    }
    enqueueMany(list);
    setStatus(`Queued ${list.length} song${list.length === 1 ? "" : "s"}`);
  }

  async function removeQueued(index) {
    if (index < 0 || index >= queue.length) return;
    const wasCurrent = index === queueIndex;
    const wasPlaying = wasCurrent && Boolean(playingId);
    queue.splice(index, 1);
    if (!queue.length) {
      queueIndex = -1;
      saveQueue();
      if (wasPlaying) await stopPlayback();
      else {
        renderQueue();
        playerBar.hidden = true;
        setNowPlayingLabel("");
      }
      return;
    }
    if (index < queueIndex) queueIndex -= 1;
    else if (wasCurrent && queueIndex >= queue.length) queueIndex = queue.length - 1;
    saveQueue();
    if (wasPlaying) {
      await playSong(songFromQueueItem(queue[queueIndex]));
      return;
    }
    renderQueue();
    syncHouseQueue();
  }

  async function playOnDevice(song) {
    stopRemotePoll();
    stopBrowserAudio();
    if (!selectedDeviceNames().length) {
      throw new Error("Select at least one UP2STREAM device");
    }
    const multi = selectedDeviceNames().length > 1;
    const startMsg = multi ? "Joining speakers…" : "Starting playback…";
    setStatus(startMsg);
    if (multi) {
      up2Hint.classList.remove("is-error");
      up2Hint.textContent = "Joining speakers…";
    }
    const remaining = filterQueueForPlayback(remainingQueueItems(), song.id);
    const queueItems =
      remaining[0] && remaining[0].id === song.id
        ? remaining
        : [queueItem(song), ...remaining.filter((item) => item.id !== song.id)];
    const playBody = {
      song_id: song.id,
      media_base_url: window.location.origin,
      queue: queueItems,
      takeover: false,
    };
    try {
      await api("/api/player/play", {
        method: "POST",
        body: JSON.stringify(playBody),
      });
    } catch (err) {
      const occ = err.detail && err.detail.occupant;
      const who = occ ? occ.name || occ.profile_id : "";
      if (err.status === 409 && who && window.confirm(`${who} is using those speakers. Take over?`)) {
        playBody.takeover = true;
        await api("/api/player/play", {
          method: "POST",
          body: JSON.stringify(playBody),
        });
      } else {
        throw err;
      }
    }
    ignoreRemoteStopUntil = Date.now() + 4000;
    markHouseTrackLoadStart();
    up2Hint.classList.remove("is-error");
    up2Hint.textContent = "Waiting for speaker to fetch the track…";
    showNowPlaying(song);
    startRemotePoll();
  }

  async function completeBrowserHandoffSeek() {
    if (!handoffSeekPending || handoffSeekApplying) return false;
    handoffSeekApplying = true;
    const pending = handoffSeekPending;
    handoffSeekPending = null;
    try {
      const pos = Number(pending.positionSecs);
      if (Number.isFinite(pos) && pos > 1) {
        await api("/api/player/seek", {
          method: "POST",
          body: JSON.stringify({ seconds: pos }),
        });
        ignoreRemoteStopUntil = Date.now() + 2000;
      }
      if (pending.wasPaused) {
        await api("/api/player/pause", { method: "POST", body: "{}" });
        isPaused = true;
        syncPauseButton();
        updateRowPlayButtons();
        return true;
      }
      return false;
    } catch (err) {
      setStatus(err.message, true);
      return false;
    } finally {
      handoffSeekApplying = false;
    }
  }

  async function handoffBrowserToHouse() {
    const song = resolvePlayingSong();
    if (!song?.id) throw new Error("No track to send to house speakers");
    const positionSecs = player.currentTime || 0;
    const wasPaused = playbackPaused();
    stopRemotePoll();
    stopBrowserAudio();
    handoffSeekPending = { positionSecs, wasPaused };
    if (wasPaused) isPaused = true;
    await playOnDevice(song);
  }

  async function completeHandoffBrowserResume() {
    if (!handoffBrowserPending) return;
    const pending = handoffBrowserPending;
    handoffBrowserPending = null;
    const pos = Number(pending.positionSecs);
    if (Number.isFinite(pos) && pos > 1) {
      try {
        player.currentTime = pos;
      } catch {
        /* seek may fail before range is ready */
      }
    }
    if (pending.wasPaused) {
      isPaused = true;
      player.pause();
    } else {
      await player.play();
      isPaused = false;
    }
    syncPauseButton();
    updateRowPlayButtons();
    updateScrubberFromPlayer();
  }

  async function handoffHouseToBrowser() {
    const song = resolvePlayingSong();
    if (!song?.id || !playingId) throw new Error("No track to move to this browser");
    stopRemotePoll();
    let positionSecs = 0;
    let remotePaused = false;
    try {
      const data = await api("/api/player/playback");
      const pos = Number(data.position_secs);
      if (Number.isFinite(pos) && pos >= 0) positionSecs = pos;
      remotePaused = String(data.status || "").toLowerCase() === "pause";
    } catch {
      const fallback = Number(scrubber.value);
      if (Number.isFinite(fallback) && fallback >= 0) positionSecs = fallback;
    }
    // isPaused / remote status only — not player.paused (browser audio was idle on house output)
    const wasPaused = isPaused || remotePaused;
    await api("/api/player/stop", {
      method: "POST",
      body: JSON.stringify({ ungroup: true }),
    });
    handoffBrowserPending = { positionSecs, wasPaused };
    isPaused = wasPaused;
    suppressQueueAdvance = true;
    try {
      player.src = `/api/media/${song.id}`;
      showNowPlaying(song, { paused: wasPaused });
      if (player.readyState >= 1) {
        await completeHandoffBrowserResume();
      }
    } finally {
      suppressQueueAdvance = false;
    }
  }

  function houseFetchOrigin() {
    return (houseMediaOrigin || window.location.origin).replace(/\/$/, "");
  }

  function stuckFetchMessage() {
    const origin = houseFetchOrigin();
    let portLabel = "the correct port";
    try {
      const u = new URL(origin);
      if (u.port) portLabel = `port ${u.port}`;
      else portLabel = u.protocol === "https:" ? "port 443" : "port 80";
    } catch {
      /* keep default */
    }
    const host =
      syncHostDevice() ||
      playerDevices.find((d) => d.id === playerGroupHostId);
    const name = host ? host.name : "the UP2STREAM";
    return (
      `UP2STREAM accepted Play but cannot fetch ${origin}. ` +
      `Allow ${name} to reach that host on ${portLabel}.`
    );
  }

  function markHouseTrackLoadStart() {
    remotePlayStartedAt = Date.now();
    remoteStuckPollCount = 0;
  }

  function clearRemotePlaybackStatusIfRecovered(status, fetched) {
    const statusNorm = String(status || "stop").toLowerCase();
    const healthy = fetched || statusNorm === "play" || statusNorm === "load";
    if (!healthy || !lastRemoteStatusError) return;
    if (statusEl.textContent === lastRemoteStatusError) {
      setStatus("");
    }
    lastRemoteStatusError = "";
  }

  async function pollRemotePlayback() {
    if (!outputIsRemote() || (!playingId && !currentYoutube)) return;
    try {
      const data = await api("/api/player/playback");
      if (data.house_media_origin) houseMediaOrigin = data.house_media_origin;
      if (data.group_host_id) playerGroupHostId = data.group_host_id;
      if (typeof data.selection_locked === "boolean") {
        houseSelectionLocked = data.selection_locked;
        if (outputIsRemote()) renderDevices();
      }
      if (data.reachable === false) {
        up2Hint.classList.add("is-error");
        up2Hint.textContent = data.error || "Device not reachable";
        return;
      }
      const song = playingId
        ? resolvePlayingSong()
        : currentYoutube
          ? { duration_secs: currentYoutube.duration_secs }
          : null;
      const snapshot = currentYoutube && currentYoutube.speakerStream
        ? {
            ...data,
            position_secs: (Number(currentYoutube.streamStart) || 0) + (Number(data.position_secs) || 0),
            duration_secs: currentYoutube.duration_secs || null,
          }
        : data;
      applyRemoteSnapshot(snapshot, song);
      if (data.devices) applyDeviceUpdates(data.devices);
      if (playingId && data.song_id && data.song_id !== playingId) {
        markHouseTrackLoadStart();
        ignoreRemoteStopUntil = Date.now() + 4000;
        const prevSong = resolvePlayingSong();
        if (prevSong) recordPlayOnEndedFallback(prevSong);
        const hopItem = queue.find((item) => item.id === data.song_id);
        if (skipDislikedEnabled() && hopItem && isDisliked(songFromQueueItem(hopItem))) {
          advanceQueue().catch((err) => setStatus(err.message, true));
          return;
        }
        if (!applyPlaybackSong(data.song_id) && !adoptingHouseQueue) {
          adoptingHouseQueue = true;
          adoptHouseQueue(
            data.song_id,
            Array.isArray(data.queue) ? data.queue : [],
            data.queue_items
          ).finally(() => {
            adoptingHouseQueue = false;
          });
        }
      }
      const status = data.status || "stop";
      const statusNorm = String(status).toLowerCase();
      const fetched = Boolean(data.media_fetched);
      if (fetched && handoffSeekPending) {
        const leavePaused = await completeBrowserHandoffSeek();
        if (leavePaused) return;
      }
      clearRemotePlaybackStatusIfRecovered(status, fetched);
      const fetchWait = currentYoutube && currentYoutube.speakerStream ? 20000 : REMOTE_FETCH_WAIT_MS;
      const waited =
        remotePlayStartedAt > 0 && Date.now() - remotePlayStartedAt >= fetchWait;
      const stuckCandidate =
        !fetched &&
        statusNorm !== "play" &&
        statusNorm !== "pause" &&
        waited &&
        (statusNorm === "load" || statusNorm === "none" || statusNorm === "stop");
      if (stuckCandidate) {
        remoteStuckPollCount += 1;
      } else {
        remoteStuckPollCount = 0;
      }
      const stuckLoad = stuckCandidate && remoteStuckPollCount >= 2;

      if (stuckLoad) {
        const msg = stuckFetchMessage();
        up2Hint.classList.add("is-error");
        up2Hint.textContent = msg;
        lastRemoteStatusError = msg;
        setStatus(msg, true);
        syncPauseButton();
        updateRowPlayButtons();
        return;
      }

      if (stuckCandidate && remoteStuckPollCount === 1) {
        up2Hint.classList.remove("is-error");
        up2Hint.textContent = "Waiting for speaker to fetch the track…";
      } else {
        up2Hint.classList.remove("is-error");
        const names = selectedDeviceNames().join(", ") || "House Location(s)";
        const hostName = (data && data.group_host_name) || names;
        const groupHint = formatGroupMissingHint(data);
        if (groupHint) {
          up2Hint.classList.toggle("is-error", groupHint.isError);
          up2Hint.textContent = groupHint.text;
        } else {
          if (data && data.group_ready) lastHouseGroupJoinAt = 0;
          up2Hint.textContent = fetched
            ? data && data.grouped
              ? `Synced to ${hostName}`
              : `Playing on ${names}`
            : "Waiting for speaker to fetch the track…";
        }
      }

      if (status === "pause") {
        isPaused = true;
        syncPauseButton();
        updateRowPlayButtons();
      } else if (status === "play" || status === "load") {
        isPaused = false;
        syncPauseButton();
        updateRowPlayButtons();
      } else if (status === "stop" && fetched && Date.now() > ignoreRemoteStopUntil) {
        if (currentYoutube && currentYoutube.speakerStream) {
          const end = Number(currentYoutube.duration_secs) || 0;
          const pos = (Number(currentYoutube.streamStart) || 0) + (Number(data.position_secs) || 0);
          if (!(end > 0 && pos >= end - 20)) return;
        }
        if (suppressQueueAdvance || queueAdvancing) return;
        if (currentYoutube) {
          stopRemotePoll();
          await stopPlayback({ notifyDevice: false });
          setStatus("Playback finished");
          return;
        }
        if (data.song_id && data.song_id !== playingId) {
          const prevSong = resolvePlayingSong();
          if (prevSong) recordPlayOnEndedFallback(prevSong);
          const nextItem = queue.find((item) => item.id === data.song_id);
          if (
            skipDislikedEnabled() &&
            nextItem &&
            isDisliked(songFromQueueItem(nextItem))
          ) {
            advanceQueue().catch((err) => setStatus(err.message, true));
            return;
          }
          if (!applyPlaybackSong(data.song_id) && !adoptingHouseQueue) {
            adoptingHouseQueue = true;
            adoptHouseQueue(
              data.song_id,
              Array.isArray(data.queue) ? data.queue : [],
              data.queue_items
            ).finally(() => {
              adoptingHouseQueue = false;
            });
          }
          ignoreRemoteStopUntil = Date.now() + 4000;
          markHouseTrackLoadStart();
          return;
        }
        if (data.song_id) {
          const song = resolvePlayingSong();
          if (song) recordPlayOnEndedFallback(song);
          return;
        }
        if (playingId) {
          const song = resolvePlayingSong();
          if (song) recordPlayOnEndedFallback(song);
        }
        stopRemotePoll();
        await stopPlayback({ notifyDevice: false });
        setStatus("Playback finished");
      }
    } catch (err) {
      up2Hint.classList.add("is-error");
      up2Hint.textContent = err.message;
    }
  }

  function startRemotePoll() {
    stopRemotePoll();
    remotePollTimer = setInterval(pollRemotePlayback, 1000);
    pollRemotePlayback();
  }

  function syncPauseButton() {
    const btn = $("btn-pause");
    if (!btn) return;
    btn.textContent = playbackPaused() ? "Resume" : "Pause";
  }

  function updateRowPlayButtons() {
    bodyEl.querySelectorAll("tr[data-id]").forEach((row) => {
      const btn = row.querySelector('[data-action="play"], [data-action="pause"]');
      if (!btn) return;
      btn.disabled = false;
      btn.classList.remove("is-busy");
      setRowPlayButton(btn, row.dataset.id !== playingId || playbackPaused());
    });
  }

  function setStatus(msg, isError = false) {
    statusEl.textContent = msg || "";
    statusEl.style.color = isError ? "var(--danger)" : "var(--muted)";
  }

  function setPlayStarting({ songId, message } = {}) {
    if (songId) playStartingSongId = songId;
    if (message) setStatus(message);
    if (!songId || !bodyEl) return;
    const row = bodyEl.querySelector(`tr[data-id="${songId}"]`);
    const btn = row && row.querySelector('[data-action="play"], [data-action="pause"]');
    if (!btn) return;
    btn.innerHTML = rowIconSvg("busy");
    btn.disabled = true;
    btn.classList.add("is-busy");
  }

  function clearPlayStarting() {
    playStartingSongId = null;
    updateRowPlayButtons();
  }

  async function api(path, options = {}) {
    const res = await fetch(path, {
      headers: { "Content-Type": "application/json", ...profileHeaders(), ...(options.headers || {}) },
      ...options,
    });
    let data = null;
    const text = await res.text();
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { detail: text };
    }
    if (!res.ok) {
      const detail = data?.detail || res.statusText;
      const err =
        detail && typeof detail === "object" && detail.message
          ? new Error(detail.message)
          : new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
      err.status = res.status;
      if (detail && typeof detail === "object") err.detail = detail;
      throw err;
    }
    return data;
  }

  function playCountLabel(n) {
    return `${n} ${n === 1 ? "play" : "plays"}`;
  }

  let statsRankTab = "tracks";

  function formatPlayedAt(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  }

  function trackRankLabel(row) {
    const artist = row.artist
      ? `<span class="play-rank-artist">${escapeHtml(row.artist)}</span>`
      : "";
    return `<span class="play-rank-title">${escapeHtml(row.title || "Untitled")}</span>${artist}`;
  }

  function renderRankList(rows, labelFor) {
    if (!rows.length) return `<p class="dialog-song">None yet.</p>`;
    return `<ol class="play-rank-list">${rows
      .map(
        (row, i) =>
          `<li><span class="play-rank-n">${i + 1}</span><span class="play-rank-label">${labelFor(row)}</span><span class="play-rank-count">${escapeHtml(playCountLabel(row.plays || 0))}</span></li>`
      )
      .join("")}</ol>`;
  }

  function renderRecentList(rows) {
    if (!rows.length) return `<p class="dialog-song">None yet.</p>`;
    return `<ol class="play-rank-list">${rows
      .map(
        (row, i) =>
          `<li><span class="play-rank-n">${i + 1}</span><span class="play-rank-label">${trackRankLabel(row)}</span><span class="play-rank-time">${escapeHtml(formatPlayedAt(row.played_at))}</span></li>`
      )
      .join("")}</ol>`;
  }

  function setStatsRankTab(tab) {
    statsRankTab = tab;
    statsEl.querySelectorAll("[data-stats-tab]").forEach((btn) => {
      const on = btn.dataset.statsTab === tab;
      btn.setAttribute("aria-selected", on ? "true" : "false");
      btn.tabIndex = on ? 0 : -1;
    });
    statsEl.querySelectorAll("[data-stats-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.statsPanel !== tab;
    });
  }

  function renderStats(payload) {
    const items = [
      ["Artists", payload.artists ?? 0],
      ["Albums", payload.albums ?? 0],
      ["Tracks", payload.tracks ?? 0],
      ["Verified", payload.verified ?? 0],
    ];
    const chips = items
      .map(
        ([label, value]) =>
          `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`
      )
      .join("");
    const tracks = payload.top_tracks || [];
    const artists = payload.top_artists || [];
    const recent = payload.recent_plays || [];
    const tabs = [
      { id: "tracks", label: "Tracks" },
      { id: "artists", label: "Artists" },
      { id: "recent", label: "Recently" },
    ];
    const noPlays = !tracks.length && !artists.length && !recent.length;
    const tabBtns = tabs
      .map(
        ({ id, label }) =>
          `<button type="button" class="source-tab" role="tab" data-stats-tab="${id}" aria-selected="false" aria-controls="stats-panel-${id}" tabindex="-1">${escapeHtml(label)}</button>`
      )
      .join("");
    const panels = noPlays
      ? `<p class="dialog-song">Plays are counted from now on. Nothing has been played yet.</p>`
      : `<div id="stats-panel-tracks" class="play-rank-panel" role="tabpanel" data-stats-panel="tracks" hidden>${renderRankList(tracks, (row) => trackRankLabel(row))}</div><div id="stats-panel-artists" class="play-rank-panel" role="tabpanel" data-stats-panel="artists" hidden>${renderRankList(artists, (row) => escapeHtml(row.name || "Unknown"))}</div><div id="stats-panel-recent" class="play-rank-panel" role="tabpanel" data-stats-panel="recent" hidden>${renderRecentList(recent)}</div>`;
    const ranks = noPlays
      ? panels
      : `<div class="stats-rank-tabs"><div class="source-tabs" role="tablist" aria-label="Play rankings">${tabBtns}</div></div><div class="play-ranks">${panels}</div>`;
    statsEl.innerHTML = `<div class="hero-stats">${chips}</div>${ranks}`;
    if (!noPlays) {
      if (!tabs.some((t) => t.id === statsRankTab)) statsRankTab = "tracks";
      if (statsRankTab === "tracks" && !tracks.length) {
        statsRankTab = artists.length ? "artists" : "recent";
      }
      setStatsRankTab(statsRankTab);
    }
  }

  async function loadLibraryStats() {
    statsEl.innerHTML = `<p class="dialog-song">Loading…</p>`;
    try {
      renderStats(await api("/api/library/stats"));
    } catch (err) {
      statsEl.innerHTML = `<p class="dialog-song">${escapeHtml(err.message)}</p>`;
    }
  }

  statsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-stats-tab]");
    if (!btn) return;
    setStatsRankTab(btn.dataset.statsTab);
  });

  const DB_PAGE = 50;
  let dbTables = [];
  let dbName = "";
  let dbOffset = 0;
  let dbQuery = "";
  let dbRequest = 0;
  let dbSearchTimer = null;

  function renderDbTables() {
    const el = $("db-tables");
    if (!dbTables.length) {
      el.innerHTML = `<p class="dialog-song">No tables.</p>`;
      return;
    }
    el.innerHTML = dbTables
      .map((table) => {
        const on = table.name === dbName;
        return `<button type="button" class="btn tiny db-table${on ? " is-active" : ""}" data-table="${escapeHtml(table.name)}" aria-pressed="${on ? "true" : "false"}">${escapeHtml(table.name)} <span class="db-count">${table.rows}</span></button>`;
      })
      .join("");
  }

  function dbCellText(value) {
    if (value === null || value === undefined) return "";
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  }

  function renderDbPage(page) {
    const total = page.total || 0;
    const offset = page.offset || 0;
    const columns = page.columns || [];
    const rows = page.rows || [];
    const start = total ? offset + 1 : 0;
    const end = offset + rows.length;
    const filtered = Boolean(page.q);
    const suffix = filtered ? (total === 1 ? " match" : " matches") : "";
    $("db-page").textContent = total
      ? `${start}–${end} of ${total}${suffix}`
      : filtered
        ? "No matches"
        : "No rows";
    $("db-prev").disabled = offset <= 0;
    $("db-next").disabled = offset + rows.length >= total;
    const grid = $("db-grid");
    if (!columns.length) {
      grid.innerHTML = `<p class="dialog-song">No columns.</p>`;
      return;
    }
    const head = columns.map((col) => `<th>${escapeHtml(col)}</th>`).join("");
    const body = rows.length
      ? rows
          .map(
            (row) =>
              `<tr>${columns
                .map((col) => `<td>${escapeHtml(dbCellText(row[col]))}</td>`)
                .join("")}</tr>`
          )
          .join("")
      : `<tr><td class="db-empty" colspan="${columns.length}">No rows.</td></tr>`;
    grid.innerHTML = `<table class="db-rows"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
    if (!page.q) {
      const listed = dbTables.find((table) => table.name === page.name);
      if (listed) listed.rows = total;
      renderDbTables();
    }
  }

  async function loadDbPage() {
    const request = ++dbRequest;
    const name = dbName;
    const offset = dbOffset;
    const grid = $("db-grid");
    if (!name) {
      grid.innerHTML = `<p class="dialog-song">No tables.</p>`;
      $("db-page").textContent = "";
      $("db-prev").disabled = true;
      $("db-next").disabled = true;
      return;
    }
    $("db-prev").disabled = true;
    $("db-next").disabled = true;
    grid.innerHTML = `<p class="dialog-song">Loading…</p>`;
    try {
      const q = dbQuery.trim();
      const qs =
        `offset=${offset}&limit=${DB_PAGE}` + (q ? `&q=${encodeURIComponent(q)}` : "");
      const page = await api(
        `/api/catalog/tables/${encodeURIComponent(name)}?${qs}`
      );
      if (request !== dbRequest) return;
      renderDbPage(page);
    } catch (err) {
      if (request !== dbRequest) return;
      $("db-prev").disabled = offset <= 0;
      $("db-next").disabled = false;
      grid.innerHTML = `<p class="dialog-song">${escapeHtml(err.message)}</p>`;
    }
  }

  function resetDbSearch() {
    dbQuery = "";
    const search = $("db-search");
    if (search) search.value = "";
  }

  async function openDatabase() {
    closeOptionsMenu();
    $("db-dialog").showModal();
    $("db-grid").innerHTML = `<p class="dialog-song">Loading…</p>`;
    $("db-page").textContent = "";
    resetDbSearch();
    try {
      const data = await api("/api/catalog/tables");
      dbTables = data.tables || [];
      if (!dbName || !dbTables.some((table) => table.name === dbName)) {
        dbName = dbTables[0] ? dbTables[0].name : "";
      }
      dbOffset = 0;
      renderDbTables();
      await loadDbPage();
    } catch (err) {
      $("db-grid").innerHTML = `<p class="dialog-song">${escapeHtml(err.message)}</p>`;
    }
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function coverSrc(albumId) {
    const id = String(albumId).replace(/\D/g, "");
    const bust = albumCoverBust.get(id);
    return bust ? `/api/art/albums/${id}?t=${encodeURIComponent(bust)}` : `/api/art/albums/${id}`;
  }

  function coverHtml(albumId, cover, size) {
    if (!albumId || cover === "missing") {
      return `<span class="art art-${size} art-empty" aria-hidden="true"></span>`;
    }
    const id = String(albumId).replace(/\D/g, "");
    if (!id) return `<span class="art art-${size} art-empty" aria-hidden="true"></span>`;
    return `<img class="art art-${size}" alt="" src="${coverSrc(id)}" />`;
  }

  function bumpAlbumCover(albumId, stamp) {
    const id = String(albumId).replace(/\D/g, "");
    if (!id) return;
    albumCoverBust.set(id, stamp || Date.now());
    const next = coverSrc(id);
    document.querySelectorAll("img.art").forEach((img) => {
      const src = img.getAttribute("src") || "";
      if (src.includes(`/api/art/albums/${id}`)) img.src = next;
    });
  }

  function playerDockVisible() {
    return Boolean((nowBox && !nowBox.hidden) || (playerBar && !playerBar.hidden));
  }

  function updateDockSpace() {
    if (
      !document.documentElement.classList.contains("player-docked")
      || document.documentElement.classList.contains("player-widget")
      || !playerDock
    ) {
      document.documentElement.style.removeProperty("--player-dock-space");
      return;
    }
    const box = playerDock.getBoundingClientRect();
    let height = box.height;
    if (!height) {
      height = [nowBox, playerBar].reduce((sum, el) => {
        if (!el || el.hidden) return sum;
        return sum + el.getBoundingClientRect().height;
      }, 0);
    }
    document.documentElement.style.setProperty("--player-dock-space", `${Math.ceil(height)}px`);
  }

  function applyPlayerDockCollapsed() {
    document.documentElement.classList.toggle("player-dock-collapsed", playerDockCollapsed);
    const label = playerDockCollapsed ? "Show now playing" : "Hide now playing";
    [dockToggle, dockToggleBar].forEach((btn) => {
      if (!btn) return;
      btn.setAttribute("aria-expanded", playerDockCollapsed ? "false" : "true");
      btn.setAttribute("aria-label", label);
      btn.title = label;
    });
    requestAnimationFrame(updateDockSpace);
  }

  function setPlayerDockCollapsed(on) {
    playerDockCollapsed = Boolean(on);
    localStorage.setItem(PLAYER_DOCK_COLLAPSED_KEY, playerDockCollapsed ? "1" : "0");
    applyPlayerDockCollapsed();
  }

  function syncPlayerWidget() {
    const widgetOn = window.matchMedia(WIDGET_QUERY).matches;
    document.documentElement.classList.toggle("player-widget", widgetOn);
    if (widgetIdle) {
      widgetIdle.hidden = !widgetOn || playerDockVisible();
    }
    requestAnimationFrame(updateDockSpace);
  }

  function syncPlayerDock() {
    const docked = window.matchMedia(DOCK_QUERY).matches && playerDockVisible();
    document.documentElement.classList.toggle("player-docked", docked);
    applyPlayerDockCollapsed();
    syncPlayerWidget();
  }

  function placePlayerBar() {
    const dock = playerDock || playerBar;
    if (!dock) return;
    const hero = document.querySelector(".hero");
    if (hero && hero.nextElementSibling !== dock) {
      hero.insertAdjacentElement("afterend", dock);
    }
    syncPlayerDock();
  }

  function setNowPlayingLabel() {
    hideNowPlayingBox();
    placePlayerBar();
  }

  function renderNowPlayingBox({ title, album, year, artist, artHtml, library = false, kicker = "Now Playing", lookup = false }) {
    nowBox.hidden = false;
    nowBoxArt.innerHTML = artHtml || `<span class="art art-now art-empty" aria-hidden="true"></span>`;
    if (nowBoxKicker) nowBoxKicker.textContent = kicker || "Now Playing";
    if (nowBoxLookup) nowBoxLookup.hidden = !lookup;
    nowBoxTitle.textContent = title || "";
    const albumText = String(album || "").trim();
    const yearText = year == null || year === "" ? "" : String(year).trim();
    const artistText = String(artist || "").trim();
    nowBoxAlbum.hidden = !albumText;
    nowBoxAlbum.textContent = albumText;
    nowBoxYear.hidden = !yearText;
    nowBoxYear.textContent = yearText;
    nowBoxArtist.hidden = !artistText;
    nowBoxArtist.textContent = artistText;
    nowBoxInfo.hidden = !library;
    if (!library && nowBoxRating) nowBoxRating.hidden = true;
  }

  function hideNowPlayingBox() {
    nowBox.hidden = true;
    nowBoxArt.replaceChildren();
    if (nowBoxKicker) nowBoxKicker.textContent = "Now Playing";
    nowBoxTitle.textContent = "";
    nowBoxAlbum.textContent = "";
    nowBoxYear.textContent = "";
    nowBoxArtist.textContent = "";
    nowBoxAlbum.hidden = true;
    nowBoxYear.hidden = true;
    nowBoxArtist.hidden = true;
    nowBoxInfo.hidden = true;
    if (nowBoxLookup) nowBoxLookup.hidden = true;
    if (nowBoxRating) nowBoxRating.hidden = true;
    paintHouseholdRatingsEl(nowBoxRatingsOthers, "");
    radioNowQuery = null;
    clearOwnPrompt();
  }

  function clearOwnPrompt() {
    if (!nowBoxOwn) return;
    nowBoxOwn.hidden = true;
    nowBoxOwn.textContent = "";
    nowBoxOwn.classList.remove("is-owned", "is-missing");
    if (nowBoxOwnActions) nowBoxOwnActions.hidden = true;
  }

  function showOwnPrompt(message, { ask = false, tone = "" } = {}) {
    if (!nowBoxOwn) return;
    nowBoxOwn.hidden = false;
    nowBoxOwn.textContent = message;
    nowBoxOwn.classList.toggle("is-owned", tone === "owned");
    nowBoxOwn.classList.toggle("is-missing", tone === "missing");
    if (nowBoxOwnActions) nowBoxOwnActions.hidden = !ask;
  }

  function formatAboutProse(text) {
    const blocks = String(text || "")
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .filter(Boolean);
    return blocks
      .map((block) => {
        let html = escapeHtml(block);
        html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
        html = html.replace(/\n/g, " ");
        return `<p>${html}</p>`;
      })
      .join("");
  }

  function renderAbout(payload) {
    $("about-title").textContent = payload.title || "About this track";
    const meta = [payload.artist_name, payload.album, payload.year].filter((part) => part);
    $("about-meta").textContent = meta.join(" · ");
    const song = payload.song ? `<div class="about-prose">${formatAboutProse(payload.song)}</div>` : "";
    const artist = payload.artist
      ? `<section class="about-section"><h3>About the artist</h3><p>${escapeHtml(payload.artist)}</p></section>`
      : "";
    const empty = !song && !artist ? `<p class="dialog-song">No background note is available for this track.</p>` : "";
    const unsure =
      payload.confidence === "low" && (payload.song || payload.artist)
        ? `<p class="dialog-song">This may be incomplete.</p>`
        : "";
    $("about-body").innerHTML = `<div class="about-body">${song}${artist}${empty}${unsure}<p class="about-credit">Written by the model. It may be wrong.</p></div>`;
  }

  function renderLyrics(payload) {
    const details = $("about-lyrics");
    const body = $("about-lyrics-body");
    details.hidden = false;
    details.querySelector("summary").textContent = "Lyrics";
    if (payload.source === "instrumental") {
      body.innerHTML = `<p class="dialog-song">Instrumental</p>`;
      return;
    }
    if (!payload.lyrics) {
      body.innerHTML = `<p class="dialog-song">No lyrics found.</p>`;
      return;
    }
    const credit = payload.source === "embedded" ? "From the file's tags" : "From LRCLIB";
    body.innerHTML = `<pre class="about-lyrics-text">${escapeHtml(payload.lyrics)}</pre><p class="about-credit">${credit}</p>`;
  }

  async function loadLyrics(songId, request, dialog) {
    const details = $("about-lyrics");
    const body = $("about-lyrics-body");
    details.open = false;
    details.hidden = false;
    const cached = lyricsCache.get(songId);
    if (cached) {
      renderLyrics(cached);
      return;
    }
    details.querySelector("summary").textContent = "Lyrics (loading…)";
    body.innerHTML = `<p class="dialog-song">Loading…</p>`;
    let pending = lyricsPending.get(songId);
    if (!pending) {
      pending = api(`/api/songs/${encodeURIComponent(songId)}/lyrics`, { method: "POST" })
        .then((data) => {
          lyricsCache.set(songId, data);
          return data;
        })
        .finally(() => lyricsPending.delete(songId));
      lyricsPending.set(songId, pending);
    }
    try {
      const data = await pending;
      if (request !== aboutRequest || !dialog.open) return;
      renderLyrics(data);
    } catch (err) {
      if (request !== aboutRequest || !dialog.open) return;
      details.querySelector("summary").textContent = "Lyrics";
      body.innerHTML = `<p class="dialog-song">${escapeHtml(err.message)}</p>`;
    }
  }

  async function openAbout() {
    if (!playingId) return;
    const songId = playingId;
    const request = ++aboutRequest;
    const dialog = $("about-dialog");
    $("about-title").textContent = nowBoxTitle.textContent || "About this track";
    const meta = [nowBoxArtist.textContent, nowBoxAlbum.textContent].filter((part) => part);
    $("about-meta").textContent = meta.join(" · ");
    if (!dialog.open) dialog.showModal();
    loadLyrics(songId, request, dialog);
    const cached = aboutCache.get(songId);
    if (cached) {
      renderAbout(cached);
      return;
    }
    $("about-body").innerHTML = `<p class="dialog-song">Loading…</p>`;
    let pending = aboutPending.get(songId);
    if (!pending) {
      pending = api(`/api/songs/${encodeURIComponent(songId)}/about`, { method: "POST" })
        .then((data) => {
          aboutCache.set(songId, data);
          return data;
        })
        .finally(() => aboutPending.delete(songId));
      aboutPending.set(songId, pending);
    }
    try {
      const data = await pending;
      if (request !== aboutRequest || !dialog.open) return;
      renderAbout(data);
    } catch (err) {
      if (request !== aboutRequest || !dialog.open) return;
      $("about-body").innerHTML = `<p class="dialog-song">${escapeHtml(err.message)}</p>`;
    }
  }

  nowBoxInfo.addEventListener("click", () => {
    openAbout();
  });

  if (nowBoxRating) {
    nowBoxRating.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-rating]");
      if (!btn || !playingId) return;
      const raw = btn.dataset.rating;
      const next = raw === "" ? null : raw;
      try {
        await setSongRating(playingId, next);
      } catch (err) {
        setStatus(err.message, true);
      }
    });
  }

  function applySkipDisliked(on) {
    localStorage.setItem(SKIP_DISLIKED_KEY, on ? "1" : "0");
    if (skipDislikedEl) skipDislikedEl.checked = on;
  }

  function applyAskWhereToPlay(on) {
    localStorage.setItem(ASK_WHERE_KEY, on ? "1" : "0");
    if (askWhereToPlayEl) askWhereToPlayEl.checked = on;
  }

  function applyShowHouseholdRatings(on) {
    localStorage.setItem(SHOW_HOUSEHOLD_RATINGS_KEY, on ? "1" : "0");
    if (showHouseholdRatingsEl) showHouseholdRatingsEl.checked = on;
  }

  if (skipDislikedEl) {
    applySkipDisliked(skipDislikedEnabled());
    skipDislikedEl.addEventListener("change", () => {
      applySkipDisliked(skipDislikedEl.checked);
      closeOptionsMenu();
    });
  }

  if (askWhereToPlayEl) {
    applyAskWhereToPlay(askWhereToPlayEnabled());
    askWhereToPlayEl.addEventListener("change", () => {
      applyAskWhereToPlay(askWhereToPlayEl.checked);
      closeOptionsMenu();
    });
  }

  if (showHouseholdRatingsEl) {
    applyShowHouseholdRatings(showHouseholdRatingsEnabled());
    showHouseholdRatingsEl.addEventListener("change", () => {
      const on = showHouseholdRatingsEl.checked;
      applyShowHouseholdRatings(on);
      if (on) {
        if (playingId) refreshNowPlayingHouseholdRatings(playingId).catch(() => {});
        if (editingId) refreshEditHouseholdRatings(editingId).catch(() => {});
      } else {
        paintHouseholdRatingsEl(nowBoxRatingsOthers, "");
        paintHouseholdRatingsEl(editHouseholdRatings, "");
      }
      closeOptionsMenu();
    });
  }

  document.body.addEventListener(
    "error",
    (event) => {
      const img = event.target;
      if (!img || !img.classList || !img.classList.contains("art")) return;
      const span = document.createElement("span");
      span.className = `${img.className} art-empty`;
      span.setAttribute("aria-hidden", "true");
      img.replaceWith(span);
    },
    true
  );

  function renderRows() {
    artistRows = [];
    albumRows = [];
    setLibraryTableMode("tracks");
    const cols = Math.max(visibleColumnCount(), 1);
    syncPlayAllButtons();
    if (!songs.length) {
      bodyEl.innerHTML = `<tr><td colspan="${cols}" class="empty">No songs match these filters.</td></tr>`;
      applyColumnVisibility();
      return;
    }

    bodyEl.innerHTML = songs
      .map((s) => {
        const conf = s.confidence || "missing";
        const year = s.year ?? "";
        const playing = s.id === playingId ? "is-playing" : "";
        const duration =
          s.duration_secs != null && Number.isFinite(s.duration_secs)
            ? formatTime(s.duration_secs)
            : "—";
        const genre = s.genre || "—";
        return `
          <tr data-id="${s.id}" class="${playing}">
            <td data-col="art">${coverHtml(s.album_id, s.cover, "row")}</td>
            <td data-col="track">${s.track_num ?? "—"}</td>
            <td data-col="artist">${
              s.artist_id
                ? `<button type="button" class="browse-link" data-browse="artist" data-id="${s.artist_id}" data-name="${escapeHtml(s.artist || "")}">${escapeHtml(s.artist || "—")}</button>`
                : escapeHtml(s.artist || "—")
            }</td>
            <td data-col="title">${escapeHtml(s.title)}</td>
            <td data-col="album">${
              s.album_id
                ? `<button type="button" class="browse-link" data-browse="album" data-id="${s.album_id}" data-name="${escapeHtml(s.album || "")}" data-artist-id="${s.album_artist_id || ""}" data-artist-name="${escapeHtml(s.album_artist || "")}">${escapeHtml(s.album || "Untitled")}</button>`
                : escapeHtml(s.album || "—")
            }</td>
            <td data-col="year">${escapeHtml(year === "" || year == null ? "—" : String(year))}</td>
            <td data-col="genre">${escapeHtml(genre)}</td>
            <td data-col="duration">${duration}</td>
            <td data-col="format">${escapeHtml(formatDisplay(s))}</td>
            <td data-col="rating" class="rating-cell">${escapeHtml(ratingLabel(songRating(s)))}</td>
            <td data-col="confidence"><span class="badge ${conf}">${conf}</span></td>
            <td data-col="source">${escapeHtml(s.source || "")}</td>
            <td data-col="actions">
              <div class="row-actions">
                ${s.id === playingId && !isPaused ? rowIconButton("pause", "pause", "Pause") : rowIconButton("play", "play", "Play")}
                ${rowIconButton("queue", "queue", "Add to queue")}
                ${rowIconButton("edit", "edit", "Edit")}
              </div>
            </td>
          </tr>`;
      })
      .join("");
    applyColumnVisibility();
  }

  function unverifiedOnly() {
    return confidenceEl.value === "unverified";
  }

  function applySongFilter(params) {
    if (unverifiedOnly()) params.set("verified", "false");
    else if (confidenceEl.value) params.set("confidence", confidenceEl.value);
    if (ratingFilterEl && ratingFilterEl.value) params.set("rating", ratingFilterEl.value);
    if (genreFilterEl && genreFilterEl.value) params.set("genre", genreFilterEl.value);
  }

  async function loadGenreFilterOptions() {
    if (!genreFilterEl) return;
    const previous = genreFilterEl.value;
    try {
      const data = await api("/api/library/genres");
      const genres = Array.isArray(data.genres) ? data.genres : [];
      genreFilterEl.innerHTML =
        '<option value="">All genres</option>' +
        genres
          .map(
            (name) =>
              `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`
          )
          .join("");
      if (previous && genres.includes(previous)) genreFilterEl.value = previous;
    } catch {
      /* keep existing options */
    }
  }

  function renderCrumb() {
    const rootLabel = searchMode === "songs" ? "Songs" : searchMode === "albums" ? "Albums" : "Artists";
    const parts = [`<button type="button" class="browse-link" data-browse="root">${rootLabel}</button>`];
    if (libraryView.artistId) {
      parts.push(
        `<button type="button" class="browse-link" data-browse="artist" data-id="${libraryView.artistId}" data-name="${escapeHtml(libraryView.artistName)}">${escapeHtml(libraryView.artistName)}</button>`
      );
    }
    if (libraryView.albumId) parts.push(`<span>${escapeHtml(libraryView.albumName)}</span>`);
    libraryCrumb.innerHTML = parts.join(" / ");
    const albumOpen = Boolean(libraryView.albumId) && !searchEl.value.trim();
    editAlbumBtn.hidden = !albumOpen;
  }

  function renderArtists(rows) {
    artistRows = Array.isArray(rows) ? rows : [];
    albumRows = [];
    setLibraryTableMode("artists");
    const cols = libraryColumnCount();
    syncPlayAllButtons();
    if (!artistRows.length) {
      const empty = searchEl.value.trim()
        ? "No artists match this search."
        : unverifiedOnly()
          ? "Every artist is verified."
          : "No artists yet. Put albums in music/Artist/Album/ and run Rescan.";
      bodyEl.innerHTML = `<tr><td colspan="${cols}" class="empty">${empty}</td></tr>`;
      return;
    }
    bodyEl.innerHTML = rows
      .map((artist) => {
        const tracks = artist.unverified_count
          ? `${artist.unverified_count} / ${artist.track_count} not verified`
          : String(artist.track_count);
        return `
          <tr>
            <td data-col="artist"><button type="button" class="browse-link" data-browse="artist" data-id="${artist.id}" data-name="${escapeHtml(artist.name)}">${escapeHtml(artist.name)}</button></td>
            <td data-col="albums">${artist.album_count}</td>
            <td data-col="tracks">${tracks}</td>
            <td data-col="actions">
              <div class="row-actions">
                ${rowIconButton("play-artist", "play", "Play", artist.id)}
                ${rowIconButton("shuffle-artist", "shuffle", "Shuffle", artist.id)}
                ${rowIconButton("queue-artist", "queue", "Add to queue", artist.id)}
              </div>
            </td>
          </tr>`;
      })
      .join("");
  }

  const ALBUM_RATING_SCALE = [
    [1, "Poor / Remove", "Actively dislike it; not worth taking up space in your library or on a shelf."],
    [2, "Mediocre / Skippable", "Has one or two decent moments, but rarely worth playing all the way through."],
    [3, "Good / Solid", "Worth keeping for a handful of standout songs, even if the rest is just okay."],
    [4, "Great / Strong Rotation", "Mostly great tracks with only minor flaws; you are always happy to put it on."],
    [5, "Essential / All-Time Favorite", "No skips; an album you return to regularly and consider a personal classic."],
  ];

  function albumStarsInner(album) {
    const current = Number(album.rating) || 0;
    return ALBUM_RATING_SCALE.map(([n, label, meaning]) => {
      const on = n <= current;
      const tip = `${n} ★ — ${label}\n${meaning}${n === current ? "\n(Click again to clear)" : ""}`;
      return `<button type="button" class="album-star${on ? " on" : ""}" data-action="rate-album" data-id="${album.id}" data-stars="${n}" title="${escapeHtml(tip)}" aria-label="${n} stars: ${escapeHtml(label)}" aria-pressed="${n === current}">${on ? "★" : "☆"}</button>`;
    }).join("");
  }

  function albumStarsHtml(album) {
    return `<span class="album-stars" role="group" aria-label="Album rating">${albumStarsInner(album)}</span>`;
  }

  async function rateAlbum(btn) {
    const albumId = Number(btn.dataset.id);
    const album = albumRows.find((row) => row.id === albumId);
    if (!album) return;
    const stars = Number(btn.dataset.stars);
    const next = Number(album.rating) === stars ? null : stars;
    const data = await api(`/api/library/albums/${albumId}/rating`, {
      method: "PUT",
      body: JSON.stringify({ rating: next }),
    });
    album.rating = data?.rating ?? null;
    const group = btn.closest(".album-stars");
    if (group) group.innerHTML = albumStarsInner(album);
  }

  function albumBrowseLabel(album, withYear) {
    const title = album.title || "";
    if (withYear && album.year != null) return `${title} (${album.year})`;
    return title;
  }

  function renderAlbums(rows) {
    albumRows = Array.isArray(rows) ? rows : [];
    artistRows = [];
    setLibraryTableMode("albums");
    const cols = libraryColumnCount();
    const showArtist = showAlbumArtistColumn();
    syncPlayAllButtons();
    if (!albumRows.length) {
      const empty = searchEl.value.trim()
        ? "No albums match this search."
        : unverifiedOnly()
          ? "Every album is verified."
          : libraryView.artistId
            ? "No albums for this artist. Choose Songs to see loose songs."
            : "No albums yet.";
      bodyEl.innerHTML = `<tr><td colspan="${cols}" class="empty">${empty}</td></tr>`;
      return;
    }
    bodyEl.innerHTML = rows
      .map((album) => {
        const count = album.unverified_count
          ? `${album.unverified_count} / ${album.track_count} not verified`
          : `${album.track_count} tracks`;
        const artistCell = showArtist
          ? `<td data-col="artist">${
              album.artist_id
                ? `<button type="button" class="browse-link" data-browse="artist" data-id="${album.artist_id}" data-name="${escapeHtml(album.artist || "")}">${escapeHtml(album.artist || "—")}</button>`
                : escapeHtml(album.artist || "—")
            }</td>`
          : "";
        const showAlbumYear = Boolean(libraryView.artistId);
        const albumLabel = albumBrowseLabel(album, showAlbumYear);
        return `
          <tr>
            <td data-col="art">${coverHtml(album.id, album.cover, "row")}</td>
            <td data-col="album"><button type="button" class="browse-link" data-browse="album" data-id="${album.id}" data-name="${escapeHtml(albumLabel)}" data-artist-id="${album.artist_id || ""}" data-artist-name="${escapeHtml(album.artist || "")}">${escapeHtml(albumLabel)}</button>${albumStarsHtml(album)}</td>
            ${artistCell}
            <td data-col="tracks">${count}</td>
            <td data-col="actions">
              <div class="row-actions">
                ${rowIconButton("play-album", "play", "Play", album.id)}
                ${rowIconButton("shuffle-album", "shuffle", "Shuffle", album.id)}
                ${rowIconButton("queue-album", "queue", "Add to queue", album.id)}
                ${rowIconButton("edit-album", "edit", "Edit", album.id)}
              </div>
            </td>
          </tr>`;
      })
      .join("");
  }

  function persistSearchMode(mode) {
    searchMode = mode === "songs" ? "songs" : mode === "albums" ? "albums" : "artists";
    localStorage.setItem(SEARCH_MODE_KEY, searchMode);
    applySearchMode();
  }

  function applySearchClear() {
    const btn = $("btn-search-clear");
    if (btn) btn.hidden = !searchEl.value;
  }

  function openBrowse(kind, dataset) {
    if (searchEl.value) searchEl.value = "";
    applySearchClear();
    if (kind === "root") {
      libraryView = { artistId: "", artistName: "", albumId: "", albumName: "" };
    } else if (kind === "artist") {
      libraryView.artistId = dataset.id || "";
      libraryView.artistName = dataset.name || "";
      libraryView.albumId = "";
      libraryView.albumName = "";
      persistSearchMode("albums");
    } else if (kind === "album") {
      libraryView.albumId = dataset.id || "";
      libraryView.albumName = dataset.name || "";
      if (dataset.artistId) {
        libraryView.artistId = dataset.artistId;
        libraryView.artistName = dataset.artistName || libraryView.artistName;
      }
      persistSearchMode("songs");
    }
    return loadSongs();
  }

  function currentListCount() {
    if (searchMode === "artists") return artistRows.length;
    if (searchMode === "albums") return albumRows.length;
    return songs.length;
  }

  function syncPlayAllButtons() {
    const enabled = currentListCount() > 0;
    $("btn-play-all").disabled = !enabled;
    $("btn-shuffle-all").disabled = !enabled;
  }

  function applySearchMode() {
    const artists = searchMode === "artists";
    const albums = searchMode === "albums";
    const songs = searchMode === "songs";
    searchModeArtistsBtn.setAttribute("aria-pressed", artists ? "true" : "false");
    searchModeAlbumsBtn.setAttribute("aria-pressed", albums ? "true" : "false");
    searchModeSongsBtn.setAttribute("aria-pressed", songs ? "true" : "false");
    searchEl.placeholder = songs ? "Artist or title…" : albums ? "Artist or album…" : "Artist…";
  }

  function setSearchMode(mode) {
    persistSearchMode(mode);
    syncPlayAllButtons();
    return loadSongs();
  }

  async function loadSongs() {
    const q = searchEl.value.trim();
    renderCrumb();
    syncPlayAllButtons();
    setStatus("Loading…");
    try {
      if (searchMode === "artists") {
        songs = [];
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (unverifiedOnly()) params.set("unverified", "true");
        const query = params.toString();
        const data = await api(`/api/library/artists${query ? `?${query}` : ""}`);
        renderArtists(data.artists || []);
        const note = unverifiedOnly() ? " with unverified tracks" : "";
        setStatus(`${data.total} artist${data.total === 1 ? "" : "s"}${note} · ${data.library_total} tracks`);
        return;
      }
      if (searchMode === "albums") {
        songs = [];
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (libraryView.artistId) params.set("artist_id", libraryView.artistId);
        if (unverifiedOnly()) params.set("unverified", "true");
        const data = await api(`/api/library/albums?${params.toString()}`);
        renderAlbums(data.albums || []);
        const note = unverifiedOnly() ? " with unverified tracks" : "";
        setStatus(`${data.total} album${data.total === 1 ? "" : "s"}${note}`);
        return;
      }
      const albumTrackOrder = Boolean(libraryView.albumId) && !q;
      const params = new URLSearchParams({
        sort: albumTrackOrder ? "track" : sortEl.value,
        order: "asc",
      });
      if (q) params.set("q", q);
      if (libraryView.albumId) params.set("album_id", libraryView.albumId);
      else if (libraryView.artistId) params.set("artist_id", libraryView.artistId);
      applySongFilter(params);
      const data = await api(`/api/songs?${params.toString()}`);
      songs = data.songs || [];
      renderRows();
      const more = data.truncated ? `, showing ${songs.length}` : "";
      setStatus(`${data.total} song${data.total === 1 ? "" : "s"}${more}`);
    } catch (err) {
      setStatus(err.message, true);
    }
  }

  function scheduleLoad() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(loadSongs, 200);
  }

  function songById(id) {
    return songs.find((s) => s.id === id);
  }

  async function patchSong(id, body) {
    const updated = await api(`/api/songs/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    const idx = songs.findIndex((s) => s.id === id);
    if (idx >= 0) {
      // id may change if filename year changed
      songs[idx] = updated;
    }
    if (playingId && (playingId === id || playingId === updated.id) && !nowBox.hidden) {
      const yearText = updated.year == null || updated.year === "" ? "" : String(updated.year);
      nowBoxYear.hidden = !yearText;
      nowBoxYear.textContent = yearText;
      const queued = queue.find((item) => item.id === id || item.id === updated.id);
      if (queued) {
        queued.year = updated.year ?? null;
        saveQueue();
      }
    }
    return updated;
  }

  function mbCandidateButton(c) {
    return `
      <button type="button" class="candidate" data-year="${c.year ?? ""}"
        data-artist="${escapeHtml(c.artist || "")}"
        data-title="${escapeHtml(c.title || "")}">
        <span>MB · ${c.year ?? "?"} · score ${c.score ?? "?"} · ${escapeHtml(c.artist || "")}${c.artist ? " — " : ""}${escapeHtml(c.title || "")}</span>
        <span>${escapeHtml(c.release_hint || "")}</span>
      </button>`;
  }

  function openEdit(song) {
    editingId = song.id;
    editSongLabel.textContent = `${song.artist} — ${song.title}`;
    refreshEditHouseholdRatings(song.id).catch(() => {});
    editArtist.value = song.artist || "";
    editTitle.value = song.title || "";
    editAlbum.value = song.album || "";
    editAlbumArtist.value = song.collection ? (song.album_artist_credit || "") : (song.album_artist || "");
    editYear.value = song.year ?? "";
    editGenre.value = song.genre || "";
    editNotes.value = song.notes || "";
    clearSongSuggest();

    const parts = [];
    const oi = song.openai;
    if (oi && (oi.year || oi.artist || oi.title)) {
      parts.push(`
        <button type="button" class="candidate" data-openai="1"
          data-year="${oi.year ?? ""}"
          data-artist="${escapeHtml(oi.artist || "")}"
          data-title="${escapeHtml(oi.title || "")}">
          <span>OpenAI · ${oi.year ?? "?"} · ${escapeHtml(oi.artist || "")} — ${escapeHtml(oi.title || "")}</span>
          <span>${escapeHtml(oi.notes || oi.confidence || "")}</span>
        </button>`);
    }
    const cands = song.candidates || [];
    parts.push(...cands.slice(0, 6).map(mbCandidateButton));
    editCandidates.innerHTML = parts.length
      ? parts.join("")
      : `<p class="dialog-song">No saved suggestions. Look up MusicBrainz or type the fields below.</p>`;
    dialog.showModal();
  }

  libraryCrumb.addEventListener("click", (e) => {
    const browseBtn = e.target.closest("[data-browse]");
    if (!browseBtn) return;
    openBrowse(browseBtn.dataset.browse, browseBtn.dataset).catch((err) => setStatus(err.message, true));
  });

  bodyEl.addEventListener("click", async (e) => {
    const browseBtn = e.target.closest("[data-browse]");
    if (browseBtn) {
      try {
        await openBrowse(browseBtn.dataset.browse, browseBtn.dataset);
      } catch (err) {
        setStatus(err.message, true);
      }
      return;
    }
    const albumStarBtn = e.target.closest("[data-action='rate-album']");
    if (albumStarBtn) {
      rateAlbum(albumStarBtn).catch((err) => setStatus(err.message, true));
      return;
    }
    const albumEditBtn = e.target.closest("[data-action='edit-album']");
    if (albumEditBtn) {
      openAlbumEdit(albumEditBtn.dataset.id).catch((err) => setStatus(err.message, true));
      return;
    }
    const collectionBtn = e.target.closest(
      "[data-action='play-artist'], [data-action='shuffle-artist'], [data-action='queue-artist'], [data-action='play-album'], [data-action='shuffle-album'], [data-action='queue-album']"
    );
    if (collectionBtn) {
      const action = collectionBtn.dataset.action;
      const params = new URLSearchParams({ order: "asc", full: "1" });
      if (action.endsWith("artist")) {
        params.set("artist_id", collectionBtn.dataset.id);
        params.set("sort", "album");
      } else {
        params.set("album_id", collectionBtn.dataset.id);
        params.set("sort", "track");
      }
      try {
        if (action.startsWith("queue")) await queueCollection(params);
        else await playCollection(params, action.startsWith("shuffle"));
      } catch (err) {
        setStatus(err.message, true);
      }
      return;
    }
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const row = btn.closest("tr[data-id]");
    if (!row) return;
    const id = row.dataset.id;
    const song = songById(id);
    if (!song) return;
    const action = btn.dataset.action;

    try {
      if (action === "play") {
        if (outputIsRemote()) {
          if (playingId === id && isPaused) {
            await api("/api/player/resume", { method: "POST", body: "{}" });
            isPaused = false;
            ignoreRemoteStopUntil = Date.now() + 2000;
            syncPauseButton();
            updateRowPlayButtons();
            startRemotePoll();
            return;
          }
          await beginSong(song);
          return;
        }
        if (playingId === id && (isPaused || player.paused) && player.src) {
          isPaused = false;
          syncPauseButton();
          updateRowPlayButtons();
          await player.play();
          row.classList.add("is-playing");
          return;
        }
        await beginSong(song);
      } else if (action === "queue") {
        enqueue(song);
        setStatus(`Queued: ${song.artist} — ${song.title}`);
      } else if (action === "pause") {
        if (outputIsRemote()) {
          await api("/api/player/pause", { method: "POST", body: "{}" });
        } else {
          player.pause();
        }
        isPaused = true;
        syncPauseButton();
        updateRowPlayButtons();
      } else if (action === "edit") {
        openEdit(song);
      }
    } catch (err) {
      clearPlayStarting();
      setStatus(err.message, true);
    }
  });

  editCandidates.addEventListener("click", (e) => {
    const btn = e.target.closest(".candidate");
    if (!btn) return;
    if (btn.dataset.year) editYear.value = btn.dataset.year;
    if (btn.dataset.artist) editArtist.value = btn.dataset.artist;
    if (btn.dataset.title) editTitle.value = btn.dataset.title;
  });

  $("edit-cancel").addEventListener("click", () => dialog.close());

  let albumEditState = null;
  let albumSuggest = null;
  let songSuggest = null;

  function sharedField(values) {
    const uniq = [...new Set(values)];
    return uniq.length === 1 ? uniq[0] : "";
  }

  async function openAlbumEdit(albumId) {
    setStatus("Loading album…");
    const data = await api(`/api/songs?album_id=${encodeURIComponent(albumId)}&full=1&sort=track`);
    const list = data.songs || [];
    if (!list.length) {
      setStatus("This album has no tracks");
      return;
    }
    const album = list[0].album || "";
    const collection = list[0].collection || "";
    const albumArtist = collection ? (list[0].album_artist_credit || "") : (list[0].album_artist || "");
    const headingArtist = collection || albumArtist;
    const year = sharedField(list.map((s) => (s.year == null ? "" : String(s.year))));
    const genre = sharedField(list.map((s) => (s.genre || "").trim()));
    const cover = list[0].cover || null;
    albumEditState = { id: String(albumId), album, albumArtist, year, genre, cover };
    albumEditLabel.textContent = `${headingArtist ? `${headingArtist} — ` : ""}${album} · ${list.length} tracks`;
    albumEditTitle.value = album;
    albumEditArtist.value = albumArtist;
    albumEditYear.value = year;
    albumEditGenre.value = genre;
    renderAlbumArtCurrent(albumId, cover);
    clearAlbumArtPicker();
    clearAlbumSuggest();
    if (collection) {
      albumEditShelf.hidden = false;
      albumEditShelf.textContent = `This album stays under ${collection} because of its folder. Album title, year, and genre are saved.`;
    } else {
      albumEditShelf.hidden = true;
      albumEditShelf.textContent = "";
    }
    albumDialog.showModal();
    setStatus("");
  }

  editAlbumBtn.addEventListener("click", () => {
    if (!libraryView.albumId) return;
    openAlbumEdit(libraryView.albumId).catch((err) => setStatus(err.message, true));
  });

  $("album-edit-cancel").addEventListener("click", () => albumDialog.close());

  function clearAlbumSuggest() {
    albumSuggest = null;
    albumSuggestResult.hidden = true;
    albumSuggestResult.textContent = "";
    albumSuggestActions.hidden = true;
    albumUseYear.hidden = true;
    albumUseGenre.hidden = true;
  }

  function clearAlbumArtPicker() {
    albumArtStatus.hidden = true;
    albumArtStatus.textContent = "";
    albumArtGrid.hidden = true;
    albumArtGrid.innerHTML = "";
  }

  function renderAlbumArtCurrent(albumId, cover) {
    albumArtCurrent.innerHTML = coverHtml(albumId, cover, "pick");
  }

  function artCandidateCaption(item) {
    const parts = [];
    const types = (item.types || []).filter(Boolean).join(", ");
    if (types) parts.push(types);
    if (item.year) parts.push(String(item.year));
    if (item.country) parts.push(item.country);
    return parts.join(" · ");
  }

  function artCandidateRelease(item) {
    return [item.artist, item.release].filter(Boolean).join(" — ");
  }

  function renderArtCandidates(candidates) {
    albumArtGrid.innerHTML = candidates
      .map((item) => {
        const source = escapeHtml(item.source || "");
        const releaseId = escapeHtml(item.release_id || "");
        const imageId = escapeHtml(item.image_id == null ? "" : String(item.image_id));
        const thumb = escapeHtml(item.thumb || "");
        const caption = escapeHtml(artCandidateCaption(item));
        const release = escapeHtml(artCandidateRelease(item));
        return `<button type="button" class="art-candidate" data-source="${source}" data-release-id="${releaseId}" data-image-id="${imageId}">
          <img alt="" src="${thumb}" />
          <span class="art-candidate-caption">${caption || "Cover"}</span>
          <span class="art-candidate-release">${release}</span>
        </button>`;
      })
      .join("");
    albumArtGrid.hidden = !candidates.length;
  }

  albumFindCoversBtn.addEventListener("click", async () => {
    if (!albumEditState) return;
    albumFindCoversBtn.disabled = true;
    albumArtStatus.hidden = false;
    albumArtStatus.textContent = "Looking up covers…";
    albumArtGrid.hidden = true;
    albumArtGrid.innerHTML = "";
    try {
      const params = new URLSearchParams({
        album: albumEditTitle.value.trim(),
        album_artist: albumEditArtist.value.trim(),
      });
      const data = await api(`/api/library/albums/${albumEditState.id}/art/candidates?${params}`);
      const candidates = data.candidates || [];
      renderArtCandidates(candidates);
      if (!candidates.length) {
        albumArtStatus.textContent = data.failed
          ? "Cover Art Archive could not be reached."
          : "No covers found.";
      } else if (data.failed) {
        albumArtStatus.textContent = `${candidates.length} cover${candidates.length === 1 ? "" : "s"}. Some lookups failed.`;
      } else {
        albumArtStatus.textContent = `${candidates.length} cover${candidates.length === 1 ? "" : "s"}. Click one to use it.`;
      }
    } catch (err) {
      albumArtStatus.textContent = err.message;
    } finally {
      albumFindCoversBtn.disabled = false;
    }
  });

  albumArtGrid.addEventListener("click", async (event) => {
    const btn = event.target.closest(".art-candidate");
    if (!btn || !albumEditState) return;
    const source = btn.dataset.source || "";
    const body = { source };
    if (source === "caa") {
      body.release_id = btn.dataset.releaseId || "";
      body.image_id = btn.dataset.imageId || "";
    }
    albumArtGrid.querySelectorAll(".art-candidate").forEach((el) => {
      el.disabled = true;
    });
    albumArtStatus.hidden = false;
    albumArtStatus.textContent = "Saving cover…";
    try {
      const data = await api(`/api/library/albums/${albumEditState.id}/art`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      albumEditState.cover = "present";
      bumpAlbumCover(albumEditState.id, data.t);
      renderAlbumArtCurrent(albumEditState.id, "present");
      albumArtGrid.querySelectorAll(".art-candidate").forEach((el) => {
        el.classList.toggle("is-selected", el === btn);
      });
      albumArtStatus.textContent = "Cover saved.";
      await loadSongs();
    } catch (err) {
      albumArtStatus.textContent = err.message;
    } finally {
      albumArtGrid.querySelectorAll(".art-candidate").forEach((el) => {
        el.disabled = false;
      });
    }
  });

  function albumSuggestLine(data) {
    const who = [data.release, data.artist].filter(Boolean).join(" — ");
    const what = [data.year, data.genre].filter((value) => value != null && value !== "").join(" · ");
    const body = [who, what].filter(Boolean).join(" · ");
    return body ? `MusicBrainz: ${body}` : "MusicBrainz: no matching album";
  }

  albumSuggestBtn.addEventListener("click", async () => {
    if (!albumEditState) return;
    albumSuggestBtn.disabled = true;
    setStatus("Looking up album on MusicBrainz…");
    try {
      const data = await api(`/api/library/albums/${albumEditState.id}/suggest`, {
        method: "POST",
        body: JSON.stringify({
          album: albumEditTitle.value.trim(),
          album_artist: albumEditArtist.value.trim(),
        }),
      });
      albumSuggest = data;
      const hasYear = data.year != null && data.year !== "";
      const hasGenre = !!(data.genre || "").trim();
      albumSuggestResult.hidden = false;
      albumSuggestResult.textContent = hasYear || hasGenre
        ? albumSuggestLine(data)
        : "MusicBrainz: no matching album";
      albumUseYear.hidden = !hasYear;
      albumUseGenre.hidden = !hasGenre;
      albumSuggestActions.hidden = !hasYear && !hasGenre;
      setStatus("");
    } catch (err) {
      setStatus(err.message, true);
    } finally {
      albumSuggestBtn.disabled = false;
    }
  });

  albumUseYear.addEventListener("click", () => {
    if (albumSuggest && albumSuggest.year != null) albumEditYear.value = String(albumSuggest.year);
  });

  albumUseGenre.addEventListener("click", () => {
    if (albumSuggest && albumSuggest.genre) albumEditGenre.value = albumSuggest.genre;
  });

  function clearSongSuggest() {
    songSuggest = null;
    songSuggestResult.hidden = true;
    songSuggestResult.textContent = "";
    songSuggestActions.hidden = true;
    songUseYear.hidden = true;
  }

  songSuggestBtn.addEventListener("click", async () => {
    if (!editingId) return;
    const artist = editArtist.value.trim();
    const title = editTitle.value.trim();
    if (!artist || !title) {
      setStatus("Artist and title are required", true);
      return;
    }
    songSuggestBtn.disabled = true;
    setStatus("Looking up song on MusicBrainz…");
    try {
      const data = await api(`/api/songs/${editingId}/suggest`, {
        method: "POST",
        body: JSON.stringify({ artist, title }),
      });
      songSuggest = data;
      const hasYear = data.year != null && data.year !== "";
      const cands = data.candidates || [];
      songSuggestResult.hidden = false;
      songSuggestResult.textContent = hasYear
        ? `MusicBrainz: ${data.year}${data.confidence ? ` · ${data.confidence}` : ""}`
        : (cands.length ? "MusicBrainz: pick a match below" : "MusicBrainz: no matching recording");
      songUseYear.hidden = !hasYear;
      songSuggestActions.hidden = !hasYear;
      editCandidates.innerHTML = cands.length
        ? cands.slice(0, 6).map(mbCandidateButton).join("")
        : `<p class="dialog-song">No MusicBrainz matches. Type the fields below.</p>`;
      setStatus("");
    } catch (err) {
      setStatus(err.message, true);
    } finally {
      songSuggestBtn.disabled = false;
    }
  });

  songUseYear.addEventListener("click", () => {
    if (songSuggest && songSuggest.year != null) editYear.value = String(songSuggest.year);
  });

  albumEditForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!albumEditState) return;
    const album = albumEditTitle.value.trim();
    const albumArtist = albumEditArtist.value.trim();
    const yearRaw = albumEditYear.value.trim();
    const genre = albumEditGenre.value.trim();
    const body = {};
    if (album && album !== albumEditState.album) body.album = album;
    if (albumArtist && albumArtist !== albumEditState.albumArtist) body.album_artist = albumArtist;
    if (yearRaw && yearRaw !== albumEditState.year) body.year = Number(yearRaw);
    if (genre && genre !== albumEditState.genre) body.genre = genre;
    try {
      const result = await api(`/api/library/albums/${albumEditState.id}/metadata`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      const saved = result.album;
      if (saved && String(libraryView.albumId) === albumEditState.id) {
        libraryView.albumId = String(saved.id);
        libraryView.albumName = saved.title || libraryView.albumName;
        if (saved.artist_id) libraryView.artistId = String(saved.artist_id);
        if (saved.artist) libraryView.artistName = saved.artist;
      }
      albumDialog.close();
      const updated = result.updated || 0;
      const verified = result.verified || 0;
      const parts = [];
      if (updated) parts.push(`Updated ${updated} track${updated === 1 ? "" : "s"}`);
      parts.push(`verified ${verified} track${verified === 1 ? "" : "s"}`);
      const message = parts.join(", ");
      setStatus(updated ? message : message.charAt(0).toUpperCase() + message.slice(1));
      await loadSongs();
    } catch (err) {
      setStatus(err.message, true);
    }
  });

  editForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!editingId) return;
    const year = Number(editYear.value);
    const artist = editArtist.value.trim();
    const title = editTitle.value.trim();
    const notes = editNotes.value;
    try {
      await patchSong(editingId, {
        year,
        artist,
        title,
        album: editAlbum.value.trim(),
        album_artist: editAlbumArtist.value.trim(),
        genre: editGenre.value.trim(),
        notes,
        verified: true,
      });
      dialog.close();
      setStatus(`Saved & verified ${artist} — ${title} (${year})`);
      await loadSongs();
    } catch (err) {
      setStatus(err.message, true);
    }
  });

  $("lookup-result-dismiss").addEventListener("click", () => {
    clearLookupResult();
  });

  rescanBtn.addEventListener("click", async () => {
    if (
      !confirm(
        "Add songs in music/ that are not in the library yet?\n\n" +
          "Tags are left as they are. Previously added tracks are skipped."
      )
    ) {
      return;
    }
    const btn = rescanBtn;
    btn.disabled = true;
    setStatus("Scanning for new songs…");
    try {
      const data = await api("/api/library/rescan?ingest=true", { method: "POST" });
      await loadGenreFilterOptions();
      await loadSongs();
      const n = data.new_count || 0;
      const dupes = data.duplicates || [];
      let detail = n === 0
        ? "No new files found in music/."
        : `Added ${n} song${n === 1 ? "" : "s"}. Tags were not changed.`;
      if (dupes.length) {
        detail += ` Warning: ${dupes.length} possible duplicate${dupes.length === 1 ? "" : "s"} (same artist/title as an existing track).`;
      }
      showLookupResult({
        title: "Rescan complete",
        detail,
        tone: n === 0 ? "muted" : "success",
      });
      setStatus(n === 0 ? "No new songs" : `Added ${n} new song${n === 1 ? "" : "s"}`);
    } catch (err) {
      showLookupResult({
        title: "Rescan failed",
        detail: err.message,
        tone: "error",
      });
      setStatus(err.message, true);
    } finally {
      btn.disabled = false;
    }
  });

  async function resumeOrRestart() {
    if (outputIsRemote() && remotePollTimer) {
      await api("/api/player/resume", { method: "POST", body: "{}" });
      ignoreRemoteStopUntil = Date.now() + 2000;
      startRemotePoll();
      isPaused = false;
      return;
    }
    if (currentStation) {
      if (!outputIsRemote() && player.getAttribute("src")) {
        await player.play();
        isPaused = false;
        return;
      }
      await playStation(currentStation);
      return;
    }
    if (currentYoutube) {
      if (!outputIsRemote() && player.getAttribute("src")) {
        await player.play();
        isPaused = false;
        return;
      }
      const url = currentYoutube.url || (currentYoutube.id
        ? `https://www.youtube.com/watch?v=${encodeURIComponent(currentYoutube.id)}`
        : "");
      if (url) await playYoutube(url);
      return;
    }
    if (playingId) {
      if (!outputIsRemote() && player.getAttribute("src")) {
        await player.play();
        isPaused = false;
        return;
      }
      const song = songById(playingId) || (queueIndex >= 0 ? songFromQueueItem(queue[queueIndex]) : null);
      if (song) await playSong(song);
    }
  }

  $("btn-pause").addEventListener("click", async () => {
    try {
      if (playbackPaused()) {
        await resumeOrRestart();
      } else if (currentStation || playingId || currentYoutube) {
        if (outputIsRemote()) {
          await api("/api/player/pause", { method: "POST", body: "{}" });
        } else {
          player.pause();
        }
        isPaused = true;
      }
      syncPauseButton();
      updateRowPlayButtons();
    } catch (err) {
      setStatus(err.message, true);
    }
  });

  $("btn-next").addEventListener("click", () => {
    if (currentStation) {
      setStatus("This station is live");
      return;
    }
    if (currentYoutube) {
      setStatus("This video is not in the queue");
      return;
    }
    advanceQueue().catch((err) => setStatus(err.message, true));
  });

  $("btn-stop").addEventListener("click", async () => {
    await stopPlayback();
    setStatus("Playback stopped");
  });

  function playVisible(shuffle) {
    const q = searchEl.value.trim();
    if (searchMode === "songs") {
      if (libraryView.albumId && !q) {
        const params = new URLSearchParams({
          order: "asc",
          full: "1",
          album_id: libraryView.albumId,
          sort: "track",
        });
        return playCollection(params, shuffle);
      }
      return playListed(shuffle);
    }
    if (searchMode === "albums") {
      const ids = albumRows.map((album) => album.id).filter(Boolean);
      if (!ids.length) {
        setStatus("No songs to play");
        return Promise.resolve();
      }
      if (ids.length === 1) {
        const params = new URLSearchParams({
          order: "asc",
          full: "1",
          album_id: String(ids[0]),
          sort: "track",
        });
        return playCollection(params, shuffle);
      }
      if (libraryView.artistId && !q) {
        const params = new URLSearchParams({
          order: "asc",
          full: "1",
          artist_id: libraryView.artistId,
          sort: "album",
        });
        return playCollection(params, shuffle);
      }
      const params = new URLSearchParams({
        order: "asc",
        full: "1",
        sort: "album",
        album_ids: ids.join(","),
      });
      return playCollection(params, shuffle);
    }
    const ids = artistRows.map((artist) => artist.id).filter(Boolean);
    if (!ids.length) {
      setStatus("No songs to play");
      return Promise.resolve();
    }
    if (ids.length === 1) {
      const params = new URLSearchParams({
        order: "asc",
        full: "1",
        artist_id: String(ids[0]),
        sort: "album",
      });
      return playCollection(params, shuffle);
    }
    if (!q) {
      const params = new URLSearchParams({ order: "asc", full: "1", sort: "album" });
      return playCollection(params, shuffle);
    }
    const params = new URLSearchParams({
      order: "asc",
      full: "1",
      sort: "album",
      artist_ids: ids.join(","),
    });
    return playCollection(params, shuffle);
  }

  $("btn-play-all").addEventListener("click", () => {
    playVisible(false).catch((err) => setStatus(err.message, true));
  });

  $("btn-shuffle-all").addEventListener("click", () => {
    playVisible(true).catch((err) => setStatus(err.message, true));
  });

  queueToggle.addEventListener("click", () => {
    setQueueCollapsed(!queueCollapsed);
  });

  $("btn-queue-clear").addEventListener("click", async () => {
    queue = [];
    queueIndex = -1;
    queueActivated = false;
    saveQueue();
    await stopPlayback();
    setStatus("Queue cleared");
  });

  queueList.addEventListener("click", async (e) => {
    const row = e.target.closest("[data-queue-index]");
    if (!row) return;
    const index = Number(row.dataset.queueIndex);
    if (e.target.closest("[data-action='remove-queue']")) {
      try {
        await removeQueued(index);
      } catch (err) {
        setStatus(err.message, true);
      }
      return;
    }
    if (!queue[index]) return;
    try {
      if (!queueIsPlaying() && !(await ensureOutputChosen())) return;
      queueIndex = index;
      saveQueue();
      await playSong(songFromQueueItem(queue[index]));
    } catch (err) {
      setStatus(err.message, true);
    }
  });

  player.addEventListener("play", () => {
    if (outputIsRemote()) return;
    isPaused = false;
    syncPauseButton();
    updateRowPlayButtons();
  });

  player.addEventListener("pause", () => {
    if (outputIsRemote()) return;
    if ((!playingId && !currentYoutube) || !player.src) return;
    if (!player.ended) {
      isPaused = true;
      syncPauseButton();
      updateRowPlayButtons();
    }
  });

  player.addEventListener("loadedmetadata", () => {
    updateScrubberFromPlayer();
    completeHandoffBrowserResume().catch((err) => setStatus(err.message, true));
  });
  player.addEventListener("durationchange", updateScrubberFromPlayer);
  player.addEventListener("timeupdate", updateScrubberFromPlayer);

  player.addEventListener("ended", () => {
    if (currentStation || outputIsRemote() || suppressQueueAdvance || queueAdvancing) return;
    if (currentYoutube) {
      currentYoutube = null;
      isPaused = false;
      syncPauseButton();
      clearNowPlaying();
      if (queue.length) setNowPlayingLabel(`${queue.length} queued`);
      else {
        setNowPlayingLabel("");
        playerBar.hidden = true;
      }
      setStatus("Playback finished");
      return;
    }
    if (!player.ended) return;
    const song = resolvePlayingSong();
    if (song) recordPlayOnEndedFallback(song);
    advanceQueue();
  });

  scrubber.addEventListener("pointerdown", () => {
    scrubbing = true;
  });

  scrubber.addEventListener("pointerup", () => {
    scrubbing = false;
    updateScrubberFromPlayer();
  });

  scrubber.addEventListener("pointercancel", () => {
    scrubbing = false;
    updateScrubberFromPlayer();
  });

  scrubber.addEventListener("input", () => {
    if (currentStation) return;
    const t = Number(scrubber.value);
    timeElapsed.textContent = formatTime(t);
    if (!outputIsRemote() && Number.isFinite(t)) {
      player.currentTime = t;
    }
  });

  scrubber.addEventListener("change", async () => {
    scrubbing = false;
    const t = Number(scrubber.value);
    if (outputIsRemote() && Number.isFinite(t)) {
      try {
        if (currentYoutube && currentYoutube.speakerStream) {
          currentYoutube.streamStart = t;
          ignoreRemoteStopUntil = Date.now() + 15000;
          remotePlayStartedAt = Date.now();
          const data = await api("/api/youtube/seek", {
            method: "POST",
            body: JSON.stringify({
              video_id: currentYoutube.id,
              seconds: t,
              media_base_url: window.location.origin,
            }),
          });
          if (Number.isFinite(data.seconds)) currentYoutube.streamStart = data.seconds;
        } else {
          await api("/api/player/seek", {
            method: "POST",
            body: JSON.stringify({ seconds: t }),
          });
        }
      } catch (err) {
        setStatus(err.message, true);
      }
      return;
    }
    updateScrubberFromPlayer();
  });

  applyLibrarySearchOpen();
  if (librarySearchBtn) {
    librarySearchBtn.addEventListener("click", () => setLibrarySearchOpen(!librarySearchOpen));
  }

  searchEl.addEventListener("input", () => {
    applySearchClear();
    scheduleLoad();
  });
  const searchClearBtn = $("btn-search-clear");
  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", () => {
      searchEl.value = "";
      applySearchClear();
      searchEl.focus();
      loadSongs();
    });
  }
  applySearchClear();
  searchModeArtistsBtn.addEventListener("click", () => {
    if (searchMode === "artists") return;
    libraryView = { artistId: "", artistName: "", albumId: "", albumName: "" };
    setSearchMode("artists").catch((err) => setStatus(err.message, true));
  });
  searchModeAlbumsBtn.addEventListener("click", () => {
    if (searchMode === "albums") return;
    libraryView.albumId = "";
    libraryView.albumName = "";
    setSearchMode("albums").catch((err) => setStatus(err.message, true));
  });
  searchModeSongsBtn.addEventListener("click", () => {
    if (searchMode === "songs") return;
    setSearchMode("songs").catch((err) => setStatus(err.message, true));
  });
  applySearchMode();
  confidenceEl.addEventListener("change", () => {
    closeLibraryFiltersAfterApply();
    loadSongs();
  });
  if (ratingFilterEl) {
    ratingFilterEl.addEventListener("change", () => {
      closeLibraryFiltersAfterApply();
      loadSongs();
    });
  }
  if (genreFilterEl) {
    genreFilterEl.addEventListener("change", () => {
      closeLibraryFiltersAfterApply();
      loadSongs();
    });
  }
  sortEl.addEventListener("change", () => {
    closeLibraryFiltersAfterApply();
    loadSongs();
  });
  $("columns-panel").addEventListener("change", onColumnToggle);

  outputSelect.addEventListener("change", async () => {
    const wasBrowser = lastOutput === "browser";
    const wasHouse = lastOutput === "up2stream";
    const nowHouse = outputIsRemote();
    const nowBrowser = !nowHouse;
    localStorage.setItem(OUTPUT_STORAGE_KEY, outputSelect.value);
    lastOutput = outputSelect.value;
    if (wasBrowser && nowHouse && playingId && !currentStation && !currentYoutube) {
      if (!selectedDeviceNames().length) {
        await applyOutputQuietly("browser");
        setStatus("Select at least one house location", true);
        syncOutputUi();
        return;
      }
      try {
        await handoffBrowserToHouse();
        syncOutputUi();
        await loadPlayerConfig();
        setStatus("Sent playback to house location(s)");
      } catch (err) {
        handoffSeekPending = null;
        handoffSeekApplying = false;
        await applyOutputQuietly("browser");
        const resume = resolvePlayingSong();
        if (resume?.id) {
          try {
            stopRemotePoll();
            player.src = `/api/media/${resume.id}`;
            showNowPlaying(resume);
            if (!isPaused) await player.play();
          } catch {
            /* handoff failed and could not restore browser audio */
          }
        }
        setStatus(err.message, true);
      }
      return;
    }
    if (wasHouse && nowBrowser && playingId && !currentStation && !currentYoutube) {
      try {
        await handoffHouseToBrowser();
        setStatus("Moved playback to this browser");
      } catch (err) {
        handoffBrowserPending = null;
        await applyOutputQuietly("up2stream");
        const resume = resolvePlayingSong();
        if (resume?.id) {
          try {
            await playOnDevice(resume);
          } catch {
            startRemotePoll();
          }
        }
        setStatus(err.message, true);
      }
      syncOutputUi();
      return;
    }
    const hadRadioOrYoutube =
      wasBrowser && nowHouse && Boolean(currentStation || currentYoutube);
    const leavingSpeakers = !outputIsRemote();
    await stopPlayback({ notifyDevice: true, ungroup: leavingSpeakers });
    if (hadRadioOrYoutube) {
      setStatus(
        "Switching output stops playback. Start again on House Location(s) if supported.",
        true
      );
    }
    syncOutputUi();
    if (outputIsRemote()) loadPlayerConfig();
  });

  async function persistSelection() {
    if (houseLocationsLocked()) {
      throw new Error("Stop house playback before changing locations");
    }
    const ids = playerDevices.filter((d) => d.selected).map((d) => d.id);
    if (ids.length > 1 && outputIsRemote()) {
      lastHouseGroupJoinAt = Date.now();
      up2Hint.classList.remove("is-error");
      up2Hint.textContent = "Joining speakers…";
    }
    const data = await api("/api/player/selection", {
      method: "PUT",
      body: JSON.stringify({ ids }),
    });
    if (data.group_host_id) playerGroupHostId = data.group_host_id;
    if (typeof data.selection_locked === "boolean") houseSelectionLocked = data.selection_locked;
    syncOutputDest();
    if (data.group_ready) lastHouseGroupJoinAt = 0;
    if (data.playback_shifted) {
      markHouseTrackLoadStart();
      ignoreRemoteStopUntil = Date.now() + 4000;
      up2Hint.classList.remove("is-error");
      up2Hint.textContent = "Waiting for speaker to fetch the track…";
    }
    if (outputIsRemote() && ids.length > 1 && !data.playback_shifted) {
      const groupHint = formatGroupMissingHint(data);
      if (groupHint) {
        up2Hint.classList.toggle("is-error", groupHint.isError);
        up2Hint.textContent = groupHint.text;
      } else if (data.group_ready) {
        up2Hint.classList.remove("is-error");
        up2Hint.textContent = `Synced to ${data.group_host_name || "speaker"}`;
      } else if (data.group_error) {
        up2Hint.classList.add("is-error");
        up2Hint.textContent = data.group_error;
      }
    }
  }

  function paintDeviceVolume(id, volume) {
    const row = up2DevicesEl.querySelector(`[data-device-id="${id}"]`);
    if (!row) return;
    const slider = row.querySelector("[data-action='volume-device']");
    const label = row.querySelector(".device-vol");
    if (slider) slider.value = String(volume);
    if (label) label.textContent = String(volume);
  }

  function queueDeviceVolumeSave(id, volume) {
    const device = playerDevices.find((d) => d.id === id);
    if (device) device.volume = volume;
    paintDeviceVolume(id, volume);
    clearTimeout(volumeSaveTimers[id]);
    volumeSaveTimers[id] = setTimeout(() => {
      api("/api/player/volume", {
        method: "POST",
        body: JSON.stringify({ device_id: id, volume }),
      }).catch((err) => setStatus(err.message, true));
    }, 120);
  }

  function nudgeDeviceVolume(id, delta) {
    const device = playerDevices.find((d) => d.id === id);
    const current = device ? deviceVolume(device) : null;
    const row = up2DevicesEl.querySelector(`[data-device-id="${id}"]`);
    const slider = row && row.querySelector("[data-action='volume-device']");
    const from = current != null ? current : Number(slider && slider.value);
    if (!Number.isFinite(from)) return;
    const next = Math.max(0, Math.min(100, Math.round(from) + delta));
    queueDeviceVolumeSave(id, next);
  }

  function queueGroupVolumeSave() {
    clearTimeout(groupVolumeSaveTimer);
    groupVolumeSaveTimer = setTimeout(() => {
      const jobs = checkedDevices().map((device) => {
        const volume = deviceVolume(device);
        if (volume == null) return Promise.resolve();
        return api("/api/player/volume", {
          method: "POST",
          body: JSON.stringify({ device_id: device.id, volume }),
        });
      });
      Promise.all(jobs).catch((err) => setStatus(err.message, true));
    }, 120);
  }

  function releaseGroupVolumeDrag() {
    clearTimeout(groupVolumeDragTimer);
    groupVolumeDragTimer = setTimeout(() => {
      groupVolumeDragging = false;
    }, 400);
  }

  function onGroupVolumeInput() {
    const next = Number(groupVolumeSlider.value);
    if (!Number.isFinite(next)) return;
    if (!groupVolumePointer) {
      groupVolumeDragging = true;
      releaseGroupVolumeDrag();
    }
    if (groupVolumeAnchor == null) groupVolumeAnchor = next;
    const delta = next - groupVolumeAnchor;
    groupVolumeAnchor = next;
    groupVolumeValue.textContent = String(next);
    if (!delta) return;
    checkedDevices().forEach((device) => {
      const current = deviceVolume(device);
      if (current == null) return;
      const updated = Math.max(0, Math.min(100, current + delta));
      device.volume = updated;
      paintDeviceVolume(device.id, updated);
    });
    queueGroupVolumeSave();
  }

  groupVolumeSlider.addEventListener("pointerdown", (e) => {
    if (groupVolumeSlider.disabled) return;
    groupVolumePointer = true;
    groupVolumeDragging = true;
    clearTimeout(groupVolumeDragTimer);
    if (e.pointerId != null) groupVolumeSlider.setPointerCapture(e.pointerId);
  });
  groupVolumeSlider.addEventListener("pointerup", () => {
    groupVolumePointer = false;
    releaseGroupVolumeDrag();
  });
  groupVolumeSlider.addEventListener("pointercancel", () => {
    groupVolumePointer = false;
    releaseGroupVolumeDrag();
  });
  groupVolumeSlider.addEventListener("lostpointercapture", () => {
    if (!groupVolumePointer) return;
    groupVolumePointer = false;
    releaseGroupVolumeDrag();
  });
  groupVolumeSlider.addEventListener("input", onGroupVolumeInput);

  function nudgeGroupVolume(delta) {
    if (groupVolumeSlider.disabled) return;
    const current = Number(groupVolumeSlider.value);
    if (!Number.isFinite(current)) return;
    const next = Math.max(0, Math.min(100, Math.round(current) + delta));
    if (next === current) return;
    groupVolumeSlider.value = String(next);
    onGroupVolumeInput();
  }

  groupVolumeDown.addEventListener("click", () => nudgeGroupVolume(-1));
  groupVolumeUp.addEventListener("click", () => nudgeGroupVolume(1));

  up2DevicesEl.addEventListener("pointerdown", (e) => {
    const slider = e.target.closest("[data-action='volume-device']");
    if (!slider) return;
    const row = slider.closest("[data-device-id]");
    volumeDraggingId = row && row.dataset.deviceId;
  });
  up2DevicesEl.addEventListener("pointerup", () => {
    volumeDraggingId = null;
  });
  up2DevicesEl.addEventListener("pointercancel", () => {
    volumeDraggingId = null;
  });

  up2DevicesEl.addEventListener("toggle", (e) => {
    const details = e.target.closest("details.device-tone");
    if (!details || !up2DevicesEl.contains(details)) return;
    const row = details.closest("[data-device-id]");
    const id = row && row.dataset.deviceId;
    if (!id) return;
    if (details.open) toneOpenIds.add(id);
    else toneOpenIds.delete(id);
  }, true);

  up2DevicesEl.addEventListener("input", (e) => {
    const toneSlider = e.target.closest("[data-action='tone-device']");
    if (toneSlider) {
      const row = toneSlider.closest("[data-device-id]");
      const band = toneSlider.getAttribute("data-band");
      const value = Number(toneSlider.value);
      if (row && (band === "bass" || band === "treble") && Number.isFinite(value)) {
        queueDeviceToneSave(row.dataset.deviceId, band, value);
      }
      return;
    }
    const slider = e.target.closest("[data-action='volume-device']");
    if (!slider) return;
    const row = slider.closest("[data-device-id]");
    if (!row) return;
    const id = row.dataset.deviceId;
    const volume = Number(slider.value);
    if (!Number.isFinite(volume)) return;
    queueDeviceVolumeSave(id, volume);
  });

  up2DevicesEl.addEventListener("change", async (e) => {
    const selectBox = e.target.closest("[data-action='select-device']");
    if (selectBox) {
      if (houseLocationsLocked()) {
        selectBox.checked = !selectBox.checked;
        setStatus("Stop house playback before changing locations", true);
        return;
      }
      const row = selectBox.closest("[data-device-id]");
      const device = playerDevices.find((d) => d.id === row.dataset.deviceId);
      if (device) device.selected = selectBox.checked;
      syncGroupVolume();
      try {
        await persistSelection();
        syncGroupVolume();
      } catch (err) {
        setStatus(err.message, true);
      }
    }
  });

  up2DevicesEl.addEventListener("submit", async (e) => {
    const form = e.target.closest("[data-action='save-device']");
    if (!form) return;
    e.preventDefault();
    const row = form.closest("[data-device-id]");
    const id = row && row.dataset.deviceId;
    const name = form.querySelector('[name="name"]').value.trim();
    const host = form.querySelector('[name="host"]').value.trim();
    const note = (form.querySelector('[name="note"]') || {}).value.trim() || "";
    const yamaha = Boolean(form.querySelector('[name="yamaha"]') && form.querySelector('[name="yamaha"]').checked);
    try {
      await api(`/api/player/devices/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name, host, note, yamaha }),
      });
      editingDeviceId = null;
      await loadPlayerConfig();
    } catch (err) {
      setStatus(err.message, true);
    }
  });

  function setDeviceAddOpen(open) {
    deviceAddForm.hidden = !open;
    deviceAddToggle.setAttribute("aria-expanded", open ? "true" : "false");
    syncDeviceHeaderButtons();
    if (!open) deviceAddForm.reset();
    else deviceAddForm.querySelector('[name="name"]').focus();
  }

  deviceAddToggle.addEventListener("click", () => setDeviceAddOpen(true));
  if (deviceReorderToggle) {
    deviceReorderToggle.addEventListener("click", () => setDeviceReorderMode(!deviceReorderMode));
  }
  $("device-add-cancel").addEventListener("click", () => setDeviceAddOpen(false));

  deviceAddForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = deviceAddForm.querySelector('[name="name"]').value.trim();
    const host = deviceAddForm.querySelector('[name="host"]').value.trim();
    const note = (deviceAddForm.querySelector('[name="note"]') || {}).value.trim() || "";
    const submit = deviceAddForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      await api("/api/player/devices", {
        method: "POST",
        body: JSON.stringify({ name, host, note }),
      });
      setDeviceAddOpen(false);
      await loadPlayerConfig();
      setStatus(`Added ${name}`);
    } catch (err) {
      setStatus(err.message, true);
    } finally {
      submit.disabled = false;
    }
  });

  up2DevicesEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const row = btn.closest("[data-device-id]");
    const id = row && row.dataset.deviceId;
    const action = btn.dataset.action;
    const device = playerDevices.find((d) => d.id === id);
    try {
      if (action === "volume-nudge") {
        const delta = Number(btn.dataset.delta);
        if (id && Number.isFinite(delta)) nudgeDeviceVolume(id, delta);
      } else if (action === "tone-nudge") {
        const delta = Number(btn.dataset.delta);
        const band = btn.dataset.band;
        if (id && Number.isFinite(delta) && (band === "bass" || band === "treble")) {
          nudgeDeviceTone(id, band, delta);
        }
      } else if (action === "mute-device" && device) {
        const data = await api("/api/player/mute", {
          method: "POST",
          body: JSON.stringify({ device_id: id, mute: !device.mute }),
        });
        device.mute = Boolean(data.mute);
        renderDevices();
      } else if (action === "move-device-up" && id) {
        await moveDevice(id, -1);
      } else if (action === "move-device-down" && id) {
        await moveDevice(id, 1);
      } else if (action === "edit-device") {
        editingDeviceId = id;
        renderDevices();
      } else if (action === "cancel-edit") {
        editingDeviceId = null;
        renderDevices();
      } else if (action === "remove-device") {
        if (!confirm(`Remove ${device ? device.name : "this device"}?`)) return;
        await api(`/api/player/devices/${id}`, { method: "DELETE" });
        editingDeviceId = null;
        await loadPlayerConfig();
      }
    } catch (err) {
      setStatus(err.message, true);
    }
  });

  async function loadPlayerConfig() {
    try {
      const data = await api("/api/player/devices");
      playerDevices = data.devices || [];
      playerGroupHostId = data.group_host_id || playerGroupHostId;
      if (typeof data.selection_locked === "boolean") houseSelectionLocked = data.selection_locked;
      syncDeviceHeaderButtons();
      renderDevices();
      if (outputIsRemote()) {
        const selected = playerDevices.filter((d) => d.selected);
        const unreachable = selected.filter((d) => d.reachable === false);
        up2Hint.classList.toggle(
          "is-error",
          (selected.length > 0 && unreachable.length === selected.length) || Boolean(data.group_error)
        );
        if (!selected.length) {
          up2Hint.textContent = playerDevices.length
            ? "Check a speaker to send Play"
            : "Add a house location";
        } else if (unreachable.length === selected.length) {
          up2Hint.textContent = unreachable[0].error || "Device not reachable";
        } else if (selected.length > 1 && data.group_error) {
          up2Hint.textContent = data.group_error;
        } else if (selected.length > 1 && data.group_ready) {
          lastHouseGroupJoinAt = 0;
          up2Hint.textContent = `Synced to ${data.group_host_name}`;
        } else if (houseLocationsLocked()) {
          up2Hint.textContent =
            "Locations are locked while house playback is running. Stop, change rooms, then Play.";
        } else if (selected.length > 1) {
          const groupHint = formatGroupMissingHint(data);
          if (groupHint) {
            up2Hint.classList.toggle("is-error", groupHint.isError);
            up2Hint.textContent = groupHint.text;
          } else {
            up2Hint.textContent = `Sync host: ${data.group_host_name || "speaker"}. Speakers join on Play.`;
          }
        } else {
          up2Hint.textContent = `Ready: ${selected.map((d) => d.name).join(", ")}`;
        }
      }
    } catch (err) {
      if (outputIsRemote()) {
        up2Hint.classList.add("is-error");
        up2Hint.textContent = err.message;
      }
    }
  }

  function renderSoundProgram(data) {
    const on = (data.power || "").toLowerCase() === "on";
    const program = (data.program || "").toLowerCase();
    sound2ch.disabled = !on;
    sound7ch.disabled = !on;
    sound2ch.classList.toggle("is-active", on && program === SOUND_2CH.toLowerCase());
    sound7ch.classList.toggle("is-active", on && program === SOUND_7CH.toLowerCase());
  }

  function rcOverrideForItem(item, cfgInputs) {
    const ov = (cfgInputs && cfgInputs[item.id]) || {};
    const labelVal = ov.label !== undefined && ov.label !== null ? String(ov.label) : "";
    const volVal = ov.volume !== undefined && ov.volume !== null ? String(ov.volume) : "";
    const visible = ov.visible !== undefined ? Boolean(ov.visible) : item.visible !== false;
    return { labelVal, volVal, visible };
  }

  const RC_REORDER_CELL = ".receiver-source-cell, .receiver-scene-cell";

  function rcReorderIsBlocked() {
    return rcSceneBusy || rcYamahaBusy || rcPioneerBusy;
  }

  function collectRcGridOrder(gridEl, idAttr) {
    if (!gridEl) return [];
    return [...gridEl.querySelectorAll(RC_REORDER_CELL)]
      .map((cell) => cell.dataset[idAttr])
      .filter(Boolean);
  }

  function restoreRcGridOrder(gridEl, ids, idAttr) {
    if (!gridEl || !ids || !ids.length) return;
    const byId = {};
    for (const cell of gridEl.querySelectorAll(RC_REORDER_CELL)) {
      const id = cell.dataset[idAttr];
      if (id) byId[id] = cell;
    }
    for (const id of ids) {
      const cell = byId[id];
      if (cell) gridEl.appendChild(cell);
    }
  }

  function createRcReorderHandle(label) {
    const handle = document.createElement("button");
    handle.type = "button";
    handle.className = "receiver-reorder-handle";
    handle.setAttribute("aria-label", `Drag to reorder ${label}`);
    handle.setAttribute("aria-grabbed", "false");
    handle.textContent = "⋮⋮";
    return handle;
  }

  function attachRcGridReorder(gridEl) {
    if (!gridEl || gridEl.dataset.rcReorderBound === "1") return;
    gridEl.dataset.rcReorderBound = "1";
    let dragCell = null;
    let dragPointerId = null;

    gridEl.addEventListener("pointerdown", (e) => {
      const handle = e.target.closest(".receiver-reorder-handle");
      if (!handle || !gridEl.classList.contains("is-reorder-mode")) return;
      const cell = handle.closest(RC_REORDER_CELL);
      if (!cell || !gridEl.contains(cell)) return;
      e.preventDefault();
      dragCell = cell;
      dragPointerId = e.pointerId;
      handle.setPointerCapture(e.pointerId);
      cell.classList.add("is-dragging");
      handle.setAttribute("aria-grabbed", "true");
    });

    gridEl.addEventListener("pointermove", (e) => {
      if (!dragCell || e.pointerId !== dragPointerId) return;
      e.preventDefault();
      const cells = [...gridEl.querySelectorAll(RC_REORDER_CELL)];
      const y = e.clientY;
      let insertBefore = null;
      for (const c of cells) {
        if (c === dragCell) continue;
        const rect = c.getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        if (y < mid) {
          insertBefore = c;
          break;
        }
      }
      if (insertBefore) {
        gridEl.insertBefore(dragCell, insertBefore);
      } else {
        gridEl.appendChild(dragCell);
      }
    });

    const endDrag = (e) => {
      if (!dragCell || e.pointerId !== dragPointerId) return;
      const handle = dragCell.querySelector(".receiver-reorder-handle");
      if (handle) {
        try {
          handle.releasePointerCapture(e.pointerId);
        } catch {
          /* pointer already released */
        }
        handle.setAttribute("aria-grabbed", "false");
      }
      dragCell.classList.remove("is-dragging");
      dragCell = null;
      dragPointerId = null;
    };
    gridEl.addEventListener("pointerup", endDrag);
    gridEl.addEventListener("pointercancel", endDrag);
  }

  function closeRcGridEditPanels(gridEl) {
    if (!gridEl) return;
    for (const panel of gridEl.querySelectorAll(".receiver-source-settings[open]")) {
      panel.open = false;
    }
  }

  function syncRcReorderGridInteractivity(cfg) {
    if (!cfg.gridEl) return;
    const editing = Boolean(cfg.mode);
    const blocked = rcReorderIsBlocked();
    if (!editing) closeRcGridEditPanels(cfg.gridEl);
    for (const btn of cfg.gridEl.querySelectorAll(".receiver-source-main-btn, .rc-scene-btn")) {
      btn.disabled = editing || blocked || btn.dataset.rcReorderForceDisabled === "1";
    }
    for (const btn of cfg.gridEl.querySelectorAll(".receiver-source-edit, .receiver-scene-edit")) {
      btn.disabled = !editing || blocked || btn.dataset.rcReorderForceDisabled === "1";
    }
    for (const saveBtn of cfg.gridEl.querySelectorAll('[data-rc-action="save-scene-settings"]')) {
      saveBtn.disabled = blocked || saveBtn.dataset.rcInputsReady !== "1";
    }
  }

  function setRcReorderMode(cfg, on) {
    cfg.mode = Boolean(on);
    if (cfg.gridEl) cfg.gridEl.classList.toggle("is-reorder-mode", cfg.mode);
    cfg.snapshot = cfg.mode ? collectRcGridOrder(cfg.gridEl, cfg.idAttr) : null;
    syncRcReorderGridInteractivity(cfg);
  }

  /** Re-baseline Cancel after an in-edit save has already persisted the grid order. */
  function refreshRcReorderSnapshot(cfg) {
    if (cfg && cfg.mode) cfg.snapshot = collectRcGridOrder(cfg.gridEl, cfg.idAttr);
  }

  function syncRcEditControls() {
    const blocked = rcReorderIsBlocked();
    if (rcEditToggle) rcEditToggle.disabled = blocked;
    if (rcEditSave) rcEditSave.disabled = blocked;
  }

  function setRcEditMode(on) {
    rcEditMode = Boolean(on);
    if (receiverControlsDialog) receiverControlsDialog.classList.toggle("is-edit-mode", rcEditMode);
    if (rcEditBar) rcEditBar.hidden = !rcEditMode;
    const normalBar = rcEditToggle && rcEditToggle.closest(".rc-footer-normal");
    if (normalBar) normalBar.hidden = rcEditMode;
    for (const cfg of rcReorderConfigs) setRcReorderMode(cfg, rcEditMode);
    for (const section of [RC_YAMAHA, RC_PIONEER]) applyRcFolding(section);
    syncRcEditControls();
  }

  function enterRcEditMode() {
    if (rcEditMode || rcReorderIsBlocked()) return;
    setRcEditMode(true);
  }

  function cancelRcEditMode() {
    if (!rcEditMode) return;
    for (const cfg of rcReorderConfigs) {
      if (cfg.snapshot && cfg.gridEl) restoreRcGridOrder(cfg.gridEl, cfg.snapshot, cfg.idAttr);
    }
    setRcEditMode(false);
  }

  async function saveRcEditMode() {
    if (!rcEditMode || rcReorderIsBlocked()) return;
    if (rcEditSave) rcEditSave.disabled = true;
    let failed = false;
    for (const cfg of rcReorderConfigs) {
      const now = collectRcGridOrder(cfg.gridEl, cfg.idAttr);
      if (cfg.snapshot && now.join("\n") === cfg.snapshot.join("\n")) continue;
      try {
        await cfg.saveFn();
        refreshRcReorderSnapshot(cfg);
      } catch (err) {
        failed = true;
        if (cfg.onError) cfg.onError(err);
      }
    }
    if (failed) {
      syncRcEditControls();
      return;
    }
    setRcEditMode(false);
  }

  const rcScenesReorderCfg = {
    gridEl: rcScenesGrid,
    idAttr: "sceneId",
    mode: false,
    snapshot: null,
    async saveFn() {
      const order = collectRcGridOrder(rcScenesGrid, "sceneId");
      rcScenesOrder = order;
      if (rcScenesHint) rcScenesHint.hidden = true;
      const data = await api("/api/receiver/scenes", {
        method: "PUT",
        body: JSON.stringify({ scenes: rcScenes, order }),
      });
      rcScenes = data.scenes || rcScenes;
      rcScenesOrder = data.order || order;
      renderRcScenes();
    },
    onError(err) {
      showRcScenesHint(err.message, true);
    },
  };

  const rcReorderConfigs = [rcScenesReorderCfg];

  function buildRcSettingsPanel(item, cfgInputs) {
    const { labelVal, volVal, visible } = rcOverrideForItem(item, cfgInputs);
    const panel = document.createElement("details");
    panel.className = "receiver-source-settings";
    panel.innerHTML = `
      <summary class="receiver-source-settings-summary" aria-hidden="true"></summary>
      <p class="output-hint">Receiver: ${escapeHtml(item.receiver_name || item.id)}</p>
      <label class="field">
        <span>Button label</span>
        <input type="text" name="label" value="${escapeHtml(labelVal)}" placeholder="${escapeHtml(item.receiver_name || item.id)}" autocomplete="off" />
      </label>
      <label class="field">
        <span>Volume on select</span>
        <input type="number" name="volume" min="0" max="100" step="1" value="${escapeHtml(volVal)}" placeholder="Leave blank" />
      </label>
      <label class="options-check">
        <input type="checkbox" name="visible"${visible ? " checked" : ""} />
        Show on remote
      </label>
      <button type="button" class="btn tiny primary" data-rc-action="save-settings">Save</button>
    `;
    return panel;
  }

  function readRcCellOverrides(cell) {
    const id = cell.dataset.inputId;
    if (!id) return null;
    const labelEl = cell.querySelector('[name="label"]');
    const volEl = cell.querySelector('[name="volume"]');
    const visEl = cell.querySelector('[name="visible"]');
    const entry = {
      visible: Boolean(visEl && visEl.checked),
      label: labelEl ? labelEl.value.trim() : "",
    };
    const volRaw = volEl ? volEl.value.trim() : "";
    if (volRaw !== "") {
      const vol = Number(volRaw);
      if (Number.isFinite(vol)) entry.volume = Math.max(0, Math.min(100, Math.round(vol)));
    }
    return { id, entry };
  }

  function collectRcRemoteConfig(gridEl, hiddenEl) {
    const order = [];
    const inputs = {};
    if (gridEl) {
      for (const cell of gridEl.querySelectorAll(".receiver-source-cell")) {
        const parsed = readRcCellOverrides(cell);
        if (!parsed) continue;
        order.push(parsed.id);
        inputs[parsed.id] = parsed.entry;
      }
    }
    if (hiddenEl) {
      for (const row of hiddenEl.querySelectorAll(".receiver-hidden-row")) {
        const parsed = readRcCellOverrides(row);
        if (!parsed) continue;
        order.push(parsed.id);
        inputs[parsed.id] = parsed.entry;
      }
    }
    return { inputs, order };
  }

  function setRcPill(section, state, text) {
    if (section.sectionEl) section.sectionEl.dataset.state = state;
    if (!section.pillEl) return;
    section.pillEl.dataset.state = state;
    const textEl = section.pillEl.querySelector(".rc-pill-text");
    if (textEl) textEl.textContent = text;
  }

  function renderRcRemoteStatus(section, data, includeMute) {
    const statusEl = section.statusEl;
    if (!data.reachable) {
      setRcPill(section, "offline", "Offline");
      if (statusEl) statusEl.textContent = "";
      return;
    }
    const power = (data.power || "").toLowerCase();
    if (power !== "on") {
      setRcPill(section, "standby", power === "standby" ? "Standby" : "Off");
      if (statusEl) statusEl.textContent = "Tap a source to turn on";
      return;
    }
    const muted = includeMute && data.muted;
    setRcPill(section, muted ? "muted" : "on", muted ? "Muted" : "On");
    const inputName = data.input_name || data.input_label;
    if (statusEl) statusEl.textContent = inputName ? `Listening to ${inputName}` : "";
  }

  /** Inputs a scene points at stay on the main grid even without a custom label. */
  function rcSceneInputIds(kind) {
    const ids = new Set();
    for (const scene of rcScenes) {
      const id =
        kind === "yamaha"
          ? resolveYamahaSceneInputId(scene.yamaha)
          : scene.pioneer && scene.pioneer.input;
      if (id) ids.add(String(id).toUpperCase());
    }
    return ids;
  }

  const RC_FOLD_MIN = 3;

  /** Named sources stay on the main grid (not folded under More inputs). */
  function rcRenamedOnReceiver(section, item) {
    if (section.kind === "yamaha") {
      const norm = (v) => String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      const name = norm(item.receiver_name);
      return Boolean(name) && name !== norm(item.id);
    }
    if (section.kind === "pioneer") {
      const label = String(item.label || "").trim();
      const factory = String(item.receiver_name || "").trim();
      return Boolean(factory) && label !== factory;
    }
    return false;
  }

  function rcMoreStorageKey(section) {
    return `coda.rc.moreOpen.${section.kind}`;
  }

  function rcMoreIsOpen(section) {
    try {
      return localStorage.getItem(rcMoreStorageKey(section)) === "1";
    } catch {
      return false;
    }
  }

  /**
   * Tuck rarely used inputs behind "More inputs" without moving them in the DOM,
   * so drag order and saved config still come from one grid.
   */
  function applyRcFolding(section) {
    const { gridEl, moreEl } = section;
    if (!gridEl) return;
    const cells = [...gridEl.querySelectorAll(".receiver-source-cell")];
    const inScenes = rcSceneInputIds(section.kind);
    const foldable = new Set(
      cells.filter(
        (cell) =>
          cell.dataset.rcPrimary !== "1" &&
          !inScenes.has(String(cell.dataset.inputId || "").toUpperCase()),
      ),
    );
    const fold = foldable.size >= RC_FOLD_MIN && foldable.size < cells.length;
    for (const cell of cells) cell.classList.toggle("is-folded", fold && foldable.has(cell));
    const open = rcMoreIsOpen(section);
    gridEl.classList.toggle("show-folded", open);
    if (moreEl) {
      moreEl.hidden = !fold || rcEditMode;
      moreEl.setAttribute("aria-expanded", open ? "true" : "false");
      moreEl.textContent = open ? "Fewer inputs" : `More inputs (${foldable.size})`;
    }
  }

  function markActiveRcScene() {
    if (!rcScenesGrid) return;
    const yInput = String(RC_YAMAHA.currentInput || "").toUpperCase();
    const pInput = String(RC_PIONEER.currentInput || "").toUpperCase();
    const program = String(RC_YAMAHA.currentProgram || "").toLowerCase();
    for (const btn of rcScenesGrid.querySelectorAll(".rc-scene-btn")) {
      const scene = rcScenes.find((item) => item.id === btn.dataset.sceneId);
      const sy = scene && resolveYamahaSceneInputId(scene.yamaha);
      const sp = scene && scene.pioneer && scene.pioneer.input;
      const programOk =
        !scene || !scene.program || !program || scene.program.toLowerCase() === program;
      const on = Boolean(
        yInput &&
          pInput &&
          sy &&
          sp &&
          String(sy).toUpperCase() === yInput &&
          String(sp).toUpperCase() === pInput &&
          programOk,
      );
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function renderRcSourceGrid(section, data) {
    const { gridEl, hiddenEl, hintEl } = section;
    if (!gridEl) return;
    const cfgInputs = (data.config && data.config.inputs) || {};
    const allInputs = data.all_inputs || [];
    section.allInputs = allInputs;
    gridEl.replaceChildren();
    const list = data.buttons || [];
    const ready = Boolean(data.reachable);
    for (const item of list) {
      const cell = document.createElement("div");
      cell.className = "receiver-source-cell";
      cell.dataset.inputId = item.id;
      const hasCustomLabel = Boolean(rcOverrideForItem(item, cfgInputs).labelVal.trim());
      cell.dataset.rcPrimary =
        hasCustomLabel || item.selected || rcRenamedOnReceiver(section, item) ? "1" : "0";
      const head = document.createElement("div");
      head.className = "receiver-source-cell-head";
      const handle = createRcReorderHandle(item.label);
      const wrap = document.createElement("div");
      wrap.className = "receiver-source-btn-wrap";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn activity-btn receiver-source-main-btn";
      if (item.selected) {
        btn.classList.add("is-active");
        btn.setAttribute("aria-current", "true");
      }
      const labelSpan = document.createElement("span");
      labelSpan.className = "receiver-source-label";
      labelSpan.textContent = item.label;
      btn.append(labelSpan);
      const busy = rcSectionIsBusy(section);
      btn.disabled = busy || !ready;
      if (!ready) btn.dataset.rcReorderForceDisabled = "1";
      btn.addEventListener("click", () => {
        runRcRemoteSelect(section, item.id).catch((err) => {
          if (!hintEl) return;
          hintEl.hidden = false;
          hintEl.classList.add("is-error");
          hintEl.textContent = err.message;
        });
      });
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn tiny ghost receiver-source-edit";
      editBtn.setAttribute("aria-label", `Edit ${item.label} button`);
      editBtn.textContent = "✎";
      editBtn.disabled = btn.disabled || !rcEditMode;
      if (!ready) editBtn.dataset.rcReorderForceDisabled = "1";
      editBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const panel = cell.querySelector(".receiver-source-settings");
        if (panel) panel.open = true;
      });
      wrap.append(btn, editBtn);
      head.append(handle, wrap);
      cell.append(head, buildRcSettingsPanel(item, cfgInputs));
      gridEl.appendChild(cell);
    }
    if (section.reorderCfg && section.reorderCfg.mode) {
      syncRcReorderGridInteractivity(section.reorderCfg);
    }
    applyRcFolding(section);
    if (hiddenEl) {
      const hiddenItems = allInputs.filter((item) => item.visible === false);
      hiddenEl.replaceChildren();
      if (!hiddenItems.length) {
        hiddenEl.hidden = true;
      } else {
        hiddenEl.hidden = false;
        const title = document.createElement("p");
        title.className = "receiver-hidden-title";
        title.textContent = "Hidden inputs";
        hiddenEl.appendChild(title);
        for (const item of hiddenItems) {
          const row = document.createElement("div");
          row.className = "receiver-hidden-row receiver-source-cell";
          row.dataset.inputId = item.id;
          const label = document.createElement("span");
          label.className = "receiver-hidden-label";
          label.textContent = `${item.label} (${item.receiver_name || item.id})`;
          const editHidden = document.createElement("button");
          editHidden.type = "button";
          editHidden.className = "btn tiny ghost receiver-hidden-edit";
          editHidden.setAttribute("aria-label", `Edit ${item.label}`);
          editHidden.textContent = "✎";
          const rowHead = document.createElement("div");
          rowHead.className = "receiver-hidden-head";
          rowHead.append(label, editHidden);
          row.append(rowHead, buildRcSettingsPanel(item, cfgInputs));
          hiddenEl.appendChild(row);
        }
      }
    }
    const onGridClick = async (e) => {
      const actionBtn = e.target.closest("[data-rc-action]");
      if (!actionBtn || !gridEl.contains(actionBtn)) return;
      const cell = actionBtn.closest(".receiver-source-cell");
      if (!cell) return;
      const action = actionBtn.dataset.rcAction;
      if (action === "save-settings") {
        await saveRcRemoteConfig(section);
        const panel = cell.querySelector(".receiver-source-settings");
        if (panel) panel.open = false;
      }
    };
    gridEl.onclick = onGridClick;
    if (hiddenEl) {
      hiddenEl.onclick = async (e) => {
        const editHidden = e.target.closest(".receiver-hidden-edit");
        if (editHidden && hiddenEl.contains(editHidden)) {
          const panel = editHidden.closest(".receiver-hidden-row")?.querySelector(".receiver-source-settings");
          if (panel) panel.open = !panel.open;
          return;
        }
        const actionBtn = e.target.closest("[data-rc-action]");
        if (!actionBtn || !hiddenEl.contains(actionBtn)) return;
        const row = actionBtn.closest(".receiver-hidden-row");
        if (!row) return;
        if (actionBtn.dataset.rcAction === "save-settings") {
          await saveRcRemoteConfig(section);
          const panel = row.querySelector(".receiver-source-settings");
          if (panel) panel.open = false;
        }
      };
    }
  }

  async function saveRcRemoteConfig(section) {
    const body = collectRcRemoteConfig(section.gridEl, section.hiddenEl);
    if (section.hintEl) section.hintEl.hidden = true;
    try {
      await api(section.putPath, {
        method: "PUT",
        body: JSON.stringify(body),
      });
      await section.reloadFn();
      refreshRcReorderSnapshot(section.reorderCfg);
    } catch (err) {
      if (section.hintEl) {
        section.hintEl.hidden = false;
        section.hintEl.classList.add("is-error");
        section.hintEl.textContent = err.message;
      }
      throw err;
    }
  }

  function rcSectionIsBusy(section) {
    return section.kind === "yamaha" ? rcYamahaBusy : rcPioneerBusy;
  }

  function setRcSectionIsBusy(section, busy) {
    if (section.kind === "yamaha") rcYamahaBusy = busy;
    else rcPioneerBusy = busy;
    syncRcSceneButtons();
  }

  function syncRcSceneButtons() {
    const blocked = rcSceneBusy || rcYamahaBusy || rcPioneerBusy;
    if (!rcScenesGrid) return;
    for (const btn of rcScenesGrid.querySelectorAll(".rc-scene-btn, .receiver-scene-edit")) {
      btn.disabled = blocked;
    }
    for (const saveBtn of rcScenesGrid.querySelectorAll('[data-rc-action="save-scene-settings"]')) {
      saveBtn.disabled = blocked;
    }
    if (rcSceneAdd) rcSceneAdd.disabled = blocked;
    for (const cfg of rcReorderConfigs) {
      if (cfg.mode) syncRcReorderGridInteractivity(cfg);
    }
    syncRcEditControls();
  }

  function nextRcSceneId() {
    const taken = new Set(rcScenes.map((item) => item.id));
    if (!taken.has("scene")) return "scene";
    let n = 2;
    while (taken.has(`scene-${n}`)) n += 1;
    return `scene-${n}`;
  }

  function defaultNewRcScene() {
    const yamahaInput =
      (rcYamahaAllInputs[0] && rcYamahaAllInputs[0].id) ||
      (rcScenes[0] && rcScenes[0].yamaha && rcScenes[0].yamaha.input) ||
      "AV1";
    const pioneerInput =
      (rcPioneerAllInputs[0] && rcPioneerAllInputs[0].id) ||
      (rcScenes[0] && rcScenes[0].pioneer && rcScenes[0].pioneer.input) ||
      "30";
    return {
      id: nextRcSceneId(),
      label: "New scene",
      yamaha: { input: String(yamahaInput), zone2: false },
      pioneer: { input: String(pioneerInput) },
      program: SOUND_2CH,
    };
  }

  async function createRcScene() {
    if (rcSceneBusy || rcYamahaBusy || rcPioneerBusy) return;
    if (rcScenesHint) rcScenesHint.hidden = true;
    const scene = defaultNewRcScene();
    if (rcScenesReorderCfg.mode) rcScenesOrder = collectRcGridOrder(rcScenesGrid, "sceneId");
    rcScenes = [...rcScenes, scene];
    rcScenesOrder = [...rcScenesOrder, scene.id];
    const data = await api("/api/receiver/scenes", {
      method: "PUT",
      body: JSON.stringify({ scenes: rcScenes, order: rcScenesOrder }),
    });
    const newId = scene.id;
    rcScenes = data.scenes || rcScenes;
    rcScenesOrder = data.order || rcScenesOrder;
    renderRcScenes();
    const cell = rcScenesGrid && rcScenesGrid.querySelector(`[data-scene-id="${newId}"]`);
    const panel = cell && cell.querySelector(".receiver-source-settings");
    if (panel) panel.open = true;
  }

  function buildRcSceneSettingsPanel(scene) {
    const panel = document.createElement("details");
    panel.className = "receiver-source-settings";
    const summary = document.createElement("summary");
    summary.className = "receiver-source-settings-summary";
    summary.setAttribute("aria-hidden", "true");
    panel.append(summary);

    const labelWrap = document.createElement("label");
    labelWrap.className = "field";
    const labelTitle = document.createElement("span");
    labelTitle.textContent = "Button label";
    const labelInput = document.createElement("input");
    labelInput.type = "text";
    labelInput.name = "scene-label";
    labelInput.value = scene.label || "";
    labelInput.autocomplete = "off";
    labelWrap.append(labelTitle, labelInput);
    panel.append(labelWrap);

    const noteWrap = document.createElement("label");
    noteWrap.className = "field";
    const noteTitle = document.createElement("span");
    noteTitle.textContent = "Note";
    const noteInput = document.createElement("input");
    noteInput.type = "text";
    noteInput.name = "scene-note";
    noteInput.value = scene.note || "";
    noteInput.maxLength = 80;
    noteInput.placeholder = "Shown under button (optional)";
    noteInput.autocomplete = "off";
    noteWrap.append(noteTitle, noteInput);
    panel.append(noteWrap);

    const yamahaWrap = document.createElement("label");
    yamahaWrap.className = "field";
    const yamahaTitle = document.createElement("span");
    yamahaTitle.textContent = "Yamaha input";
    const yamahaSelect = document.createElement("select");
    yamahaSelect.name = "yamaha-input";
    const yamahaChosen = (scene.yamaha && scene.yamaha.input) || "";
    if (rcYamahaAllInputs.length) {
      for (const item of rcYamahaAllInputs) {
        const opt = document.createElement("option");
        opt.value = item.id;
        opt.textContent = (item.receiver_name || item.label || item.id).trim();
        if (item.id === yamahaChosen) opt.selected = true;
        yamahaSelect.append(opt);
      }
    } else {
      const opt = document.createElement("option");
      opt.value = yamahaChosen;
      opt.textContent = yamahaChosen || "Load receiver status first";
      yamahaSelect.append(opt);
      yamahaSelect.disabled = true;
    }
    yamahaWrap.append(yamahaTitle, yamahaSelect);
    panel.append(yamahaWrap);

    const pioneerWrap = document.createElement("label");
    pioneerWrap.className = "field";
    const pioneerTitle = document.createElement("span");
    pioneerTitle.textContent = "Pioneer input";
    const pioneerSelect = document.createElement("select");
    pioneerSelect.name = "pioneer-input";
    const pioneerChosen = (scene.pioneer && scene.pioneer.input) || "";
    if (rcPioneerAllInputs.length) {
      for (const item of rcPioneerAllInputs) {
        const opt = document.createElement("option");
        opt.value = item.id;
        opt.textContent = (item.label || item.receiver_name || item.id).trim();
        if (String(item.id) === String(pioneerChosen)) opt.selected = true;
        pioneerSelect.append(opt);
      }
    } else {
      const opt = document.createElement("option");
      opt.value = pioneerChosen;
      opt.textContent = pioneerChosen || "Load receiver status first";
      pioneerSelect.append(opt);
      pioneerSelect.disabled = true;
    }
    pioneerWrap.append(pioneerTitle, pioneerSelect);
    panel.append(pioneerWrap);

    const yamahaVolWrap = document.createElement("label");
    yamahaVolWrap.className = "field";
    const yamahaVolTitle = document.createElement("span");
    yamahaVolTitle.textContent = "Yamaha volume on select";
    const yamahaVolInput = document.createElement("input");
    yamahaVolInput.type = "number";
    yamahaVolInput.name = "yamaha-volume";
    yamahaVolInput.min = "0";
    yamahaVolInput.max = "100";
    yamahaVolInput.step = "1";
    const yamahaVol =
      scene.yamaha && scene.yamaha.volume !== undefined && scene.yamaha.volume !== null
        ? String(scene.yamaha.volume)
        : "";
    yamahaVolInput.value = yamahaVol;
    yamahaVolInput.placeholder = "Leave blank";
    yamahaVolWrap.append(yamahaVolTitle, yamahaVolInput);
    panel.append(yamahaVolWrap);

    const pioneerVolWrap = document.createElement("label");
    pioneerVolWrap.className = "field";
    const pioneerVolTitle = document.createElement("span");
    pioneerVolTitle.textContent = "Pioneer volume on select";
    const pioneerVolInput = document.createElement("input");
    pioneerVolInput.type = "number";
    pioneerVolInput.name = "pioneer-volume";
    pioneerVolInput.min = "0";
    pioneerVolInput.max = "100";
    pioneerVolInput.step = "1";
    const pioneerVol =
      scene.pioneer && scene.pioneer.volume !== undefined && scene.pioneer.volume !== null
        ? String(scene.pioneer.volume)
        : "";
    pioneerVolInput.value = pioneerVol;
    pioneerVolInput.placeholder = "Leave blank";
    pioneerVolWrap.append(pioneerVolTitle, pioneerVolInput);
    panel.append(pioneerVolWrap);

    const programFieldset = document.createElement("fieldset");
    programFieldset.className = "receiver-scene-program";
    const programLegend = document.createElement("legend");
    programLegend.textContent = "Sound mode";
    programFieldset.append(programLegend);
    const programVal = scene.program === SOUND_7CH ? SOUND_7CH : SOUND_2CH;
    const programGroup = `scene-program-${scene.id}`;
    for (const prog of [SOUND_2CH, SOUND_7CH]) {
      const progLabel = document.createElement("label");
      progLabel.className = "options-check";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = programGroup;
      radio.value = prog;
      if (prog === programVal) radio.checked = true;
      progLabel.append(radio, document.createTextNode(prog === SOUND_2CH ? "2 Channel Stereo" : "7 Channel Stereo"));
      programFieldset.append(progLabel);
    }
    panel.append(programFieldset);

    const zone2Label = document.createElement("label");
    zone2Label.className = "options-check";
    const zone2Input = document.createElement("input");
    zone2Input.type = "checkbox";
    zone2Input.name = "yamaha-zone2";
    zone2Input.checked = Boolean(scene.yamaha && scene.yamaha.zone2);
    zone2Label.append(zone2Input, document.createTextNode("Turn on Zone 2"));
    panel.append(zone2Label);

    const inputsReady = rcYamahaAllInputs.length > 0 && rcPioneerAllInputs.length > 0;
    if (!inputsReady) {
      const hint = document.createElement("p");
      hint.className = "output-hint";
      hint.textContent = "Open Receiver Controls when receivers are reachable to pick inputs.";
      panel.append(hint);
    }

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn tiny primary";
    saveBtn.dataset.rcAction = "save-scene-settings";
    saveBtn.textContent = "Save";
    saveBtn.dataset.rcInputsReady = inputsReady ? "1" : "0";
    saveBtn.disabled = !inputsReady;
    panel.append(saveBtn);
    return panel;
  }

  function readRcSceneCellOverrides(cell) {
    const id = cell.dataset.sceneId;
    const base = rcScenes.find((item) => item.id === id);
    if (!id || !base) return null;
    const labelEl = cell.querySelector('[name="scene-label"]');
    const noteEl = cell.querySelector('[name="scene-note"]');
    const yamahaEl = cell.querySelector('[name="yamaha-input"]');
    const pioneerEl = cell.querySelector('[name="pioneer-input"]');
    const programEl = cell.querySelector(`[name="scene-program-${id}"]:checked`);
    const label = labelEl ? labelEl.value.trim() : base.label;
    if (!label) return null;
    const note = noteEl ? noteEl.value.trim().slice(0, 80) : (base.note || "").trim();
    const yamahaInput = yamahaEl ? yamahaEl.value.trim() : (base.yamaha && base.yamaha.input) || "";
    const pioneerInput = pioneerEl ? pioneerEl.value.trim() : (base.pioneer && base.pioneer.input) || "";
    if (!yamahaInput || !pioneerInput) return null;
    const program =
      programEl && (programEl.value === SOUND_2CH || programEl.value === SOUND_7CH)
        ? programEl.value
        : base.program || SOUND_2CH;
    const zone2El = cell.querySelector('[name="yamaha-zone2"]');
    const zone2 = zone2El ? zone2El.checked : Boolean(base.yamaha && base.yamaha.zone2);
    const yamahaOut = { input: yamahaInput, zone2 };
    const yamahaVolEl = cell.querySelector('[name="yamaha-volume"]');
    const yamahaVolRaw = yamahaVolEl ? yamahaVolEl.value.trim() : "";
    if (yamahaVolRaw !== "") {
      const vol = Number(yamahaVolRaw);
      if (Number.isFinite(vol)) yamahaOut.volume = Math.max(0, Math.min(100, Math.round(vol)));
    }
    const pioneerOut = { input: pioneerInput };
    const pioneerVolEl = cell.querySelector('[name="pioneer-volume"]');
    const pioneerVolRaw = pioneerVolEl ? pioneerVolEl.value.trim() : "";
    if (pioneerVolRaw !== "") {
      const vol = Number(pioneerVolRaw);
      if (Number.isFinite(vol)) pioneerOut.volume = Math.max(0, Math.min(100, Math.round(vol)));
    }
    return {
      id,
      label,
      note,
      yamaha: yamahaOut,
      pioneer: pioneerOut,
      program,
    };
  }

  async function saveRcSceneSettings(cell) {
    const entry = readRcSceneCellOverrides(cell);
    if (!entry) {
      showRcScenesHint("Complete all scene fields before saving", true);
      return;
    }
    rcScenes = rcScenes.map((item) => (item.id === entry.id ? entry : item));
    if (rcScenesReorderCfg.mode) rcScenesOrder = collectRcGridOrder(rcScenesGrid, "sceneId");
    if (rcScenesHint) rcScenesHint.hidden = true;
    const data = await api("/api/receiver/scenes", {
      method: "PUT",
      body: JSON.stringify({ scenes: rcScenes, order: rcScenesOrder }),
    });
    rcScenes = data.scenes || rcScenes;
    rcScenesOrder = data.order || rcScenesOrder;
    const panel = cell.querySelector(".receiver-source-settings");
    if (panel) panel.open = false;
    renderRcScenes();
  }

  async function loadRcScenes() {
    const data = await api("/api/receiver/scenes");
    rcScenes = data.scenes || [];
    rcScenesOrder = data.order && data.order.length ? data.order : rcScenes.map((s) => s.id);
  }

  function renderRcScenes() {
    if (!rcScenesGrid) return;
    const blocked = rcSceneBusy || rcYamahaBusy || rcPioneerBusy;
    rcScenesGrid.replaceChildren();
    const order = rcScenesOrder.length ? rcScenesOrder : rcScenes.map((s) => s.id);
    const byId = Object.fromEntries(rcScenes.map((s) => [s.id, s]));
    for (const sid of order) {
      const scene = byId[sid];
      if (!scene) continue;
      const cell = document.createElement("div");
      cell.className = "receiver-scene-cell receiver-source-cell";
      cell.dataset.sceneId = scene.id;
      const head = document.createElement("div");
      head.className = "receiver-source-cell-head";
      const handle = createRcReorderHandle(scene.label);
      const wrap = document.createElement("div");
      wrap.className = "receiver-source-btn-wrap";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn activity-btn rc-scene-btn receiver-source-main-btn";
      btn.dataset.sceneId = scene.id;
      btn.disabled = blocked || rcEditMode;
      const labelSpan = document.createElement("span");
      labelSpan.className = "receiver-source-label";
      labelSpan.textContent = scene.label;
      btn.append(labelSpan);
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn tiny ghost receiver-source-edit receiver-scene-edit";
      editBtn.setAttribute("aria-label", `Edit ${scene.label} scene`);
      editBtn.textContent = "✎";
      editBtn.disabled = blocked || !rcEditMode;
      wrap.append(btn, editBtn);
      head.append(handle, wrap);
      cell.append(head);
      const sceneNote = (scene.note || "").trim();
      if (sceneNote) {
        const noteEl = document.createElement("span");
        noteEl.className = "receiver-scene-note";
        noteEl.textContent = sceneNote;
        cell.append(noteEl);
      }
      cell.append(buildRcSceneSettingsPanel(scene));
      rcScenesGrid.appendChild(cell);
    }
    if (rcScenesReorderCfg.mode) {
      refreshRcReorderSnapshot(rcScenesReorderCfg);
      syncRcReorderGridInteractivity(rcScenesReorderCfg);
    }
    markActiveRcScene();
    applyRcFolding(RC_YAMAHA);
    applyRcFolding(RC_PIONEER);
  }

  function resolveYamahaInputIdByReceiverName(name) {
    const target = (name || "").trim();
    if (!target) return null;
    const hit = rcYamahaAllInputs.find(
      (item) => (item.receiver_name || "").trim() === target,
    );
    return hit && hit.id ? String(hit.id) : null;
  }

  function showRcScenesHint(message, isError) {
    if (!rcScenesHint) return;
    rcScenesHint.hidden = false;
    rcScenesHint.textContent = message;
    rcScenesHint.classList.toggle("is-error", Boolean(isError));
  }

  function resolveYamahaSceneInputId(yamahaCfg) {
    if (!yamahaCfg) return null;
    if (yamahaCfg.input) return String(yamahaCfg.input);
    if (yamahaCfg.inputId) return String(yamahaCfg.inputId);
    if (yamahaCfg.receiverName) {
      return resolveYamahaInputIdByReceiverName(yamahaCfg.receiverName);
    }
    return null;
  }

  async function runRcScene(sceneId) {
    if (rcSceneBusy || rcYamahaBusy || rcPioneerBusy) return;
    const scene = rcScenes.find((item) => item.id === sceneId);
    if (!scene) return;
    const yamahaInputId = resolveYamahaSceneInputId(scene.yamaha);
    if (!yamahaInputId) {
      showRcScenesHint("Yamaha input not configured for scene", true);
      return;
    }
    const pioneerInput = scene.pioneer && scene.pioneer.input;
    if (!pioneerInput) {
      showRcScenesHint("Pioneer input not configured for scene", true);
      return;
    }
    rcSceneBusy = true;
    syncRcSceneButtons();
    if (rcScenesHint) {
      rcScenesHint.hidden = true;
      rcScenesHint.textContent = "";
      rcScenesHint.classList.remove("is-error");
    }
    if (RC_YAMAHA.hintEl) RC_YAMAHA.hintEl.hidden = true;
    if (RC_PIONEER.hintEl) RC_PIONEER.hintEl.hidden = true;
    setRcSectionIsBusy(RC_YAMAHA, true);
    setRcSectionIsBusy(RC_PIONEER, true);
    setRcSectionBusy(RC_YAMAHA, true);
    setRcSectionBusy(RC_PIONEER, true);
    const errors = [];
    let yamahaSelectOk = false;
    const yamahaVol =
      scene.yamaha && scene.yamaha.volume !== undefined && scene.yamaha.volume !== null
        ? Number(scene.yamaha.volume)
        : null;
    const pioneerVol =
      scene.pioneer && scene.pioneer.volume !== undefined && scene.pioneer.volume !== null
        ? Number(scene.pioneer.volume)
        : null;
    const yamahaSelectBody = { input: yamahaInputId };
    if (Number.isFinite(yamahaVol)) yamahaSelectBody.volume = Math.round(yamahaVol);
    const pioneerSelectBody = { input: pioneerInput };
    if (Number.isFinite(pioneerVol)) pioneerSelectBody.volume = Math.round(pioneerVol);
    try {
      const [yamahaResult, pioneerResult] = await Promise.allSettled([
        api(RC_YAMAHA.selectPath, {
          method: "POST",
          body: JSON.stringify(yamahaSelectBody),
        }),
        api(RC_PIONEER.selectPath, {
          method: "POST",
          body: JSON.stringify(pioneerSelectBody),
        }),
      ]);
      if (yamahaResult.status === "fulfilled") {
        yamahaSelectOk = true;
      } else {
        errors.push(yamahaResult.reason?.message || "Yamaha scene step failed");
      }
      if (pioneerResult.status === "rejected") {
        errors.push(pioneerResult.reason?.message || "Pioneer scene step failed");
      }
      const program = scene.program;
      if (yamahaSelectOk && program) {
        try {
          await api("/api/yamaha/program", {
            method: "POST",
            body: JSON.stringify({ program }),
          });
        } catch (err) {
          errors.push(err.message || "Yamaha sound program failed");
        }
      }
      if (yamahaSelectOk && scene.yamaha && scene.yamaha.zone2) {
        try {
          await api("/api/yamaha/zone2/power", {
            method: "POST",
            body: JSON.stringify({ on: true }),
          });
        } catch (err) {
          errors.push(err.message || "Yamaha Zone 2 power failed");
        }
      }
      if (errors.length) showRcScenesHint(errors.join(" · "), true);
    } finally {
      setRcSectionIsBusy(RC_YAMAHA, false);
      setRcSectionIsBusy(RC_PIONEER, false);
      setRcSectionBusy(RC_YAMAHA, false);
      setRcSectionBusy(RC_PIONEER, false);
      rcSceneBusy = false;
      syncRcSceneButtons();
      await Promise.all([loadRcYamaha().catch(() => {}), loadRcPioneer().catch(() => {})]);
    }
  }

  async function runRcRemoteSelect(section, inputId) {
    if (rcSectionIsBusy(section)) return;
    setRcSectionIsBusy(section, true);
    setRcSectionBusy(section, true);
    if (section.hintEl) section.hintEl.hidden = true;
    try {
      await api(section.selectPath, {
        method: "POST",
        body: JSON.stringify({ input: inputId }),
      });
    } finally {
      setRcSectionIsBusy(section, false);
      setRcSectionBusy(section, false);
    }
    await section.reloadFn();
  }

  function setRcSectionBusy(section, busy) {
    if (section.gridEl) {
      for (const btn of section.gridEl.querySelectorAll(".receiver-source-main-btn")) {
        const forced = btn.dataset.rcReorderForceDisabled === "1";
        btn.disabled = busy || rcEditMode || forced;
        const wrap = btn.closest(".receiver-source-btn-wrap");
        const edit = wrap && wrap.querySelector(".receiver-source-edit");
        if (edit) edit.disabled = busy || forced || !rcEditMode;
      }
    }
    if (section.kind === "yamaha" && rcYamahaMute) {
      rcYamahaMute.disabled = busy || rcYamahaMute.dataset.allow !== "1";
    }
    if (section.offBtn) section.offBtn.disabled = busy || !section.lastReachable;
  }

  const RC_YAMAHA = {
    kind: "yamaha",
    remotePath: "/api/yamaha/remote",
    selectPath: "/api/yamaha/remote/select",
    putPath: "/api/yamaha/remote",
    volumePath: "/api/yamaha/volume",
    powerPath: "/api/yamaha/power",
    mutePath: "/api/yamaha/mute",
    gridEl: rcYamahaGrid,
    hiddenEl: rcYamahaHidden,
    statusEl: rcYamahaStatus,
    hintEl: rcYamahaHint,
    retryEl: rcYamahaRetry,
    volumeSlider: rcYamahaVolumeSlider,
    volumeDown: rcYamahaVolumeDown,
    volumeUp: rcYamahaVolumeUp,
    volumeValue: rcYamahaVolumeValue,
    muteBtn: rcYamahaMute,
    offBtn: rcYamahaOff,
    sectionEl: rcYamahaSection,
    pillEl: rcYamahaPill,
    moreEl: rcYamahaMore,
    currentInput: "",
    lastReachable: false,
    reloadFn: () => loadRcYamaha(),
    allInputs: [],
  };

  const RC_PIONEER = {
    kind: "pioneer",
    remotePath: "/api/pioneer/remote",
    selectPath: "/api/pioneer/remote/select",
    putPath: "/api/pioneer/remote",
    volumePath: "/api/pioneer/volume",
    powerPath: "/api/pioneer/power",
    gridEl: rcPioneerGrid,
    hiddenEl: rcPioneerHidden,
    statusEl: rcPioneerStatus,
    hintEl: rcPioneerHint,
    retryEl: rcPioneerRetry,
    volumeSlider: rcPioneerVolumeSlider,
    volumeDown: rcPioneerVolumeDown,
    volumeUp: rcPioneerVolumeUp,
    volumeValue: rcPioneerVolumeValue,
    offBtn: rcPioneerOff,
    sectionEl: rcPioneerSection,
    pillEl: rcPioneerPill,
    moreEl: rcPioneerMore,
    currentInput: "",
    lastReachable: false,
    reloadFn: () => loadRcPioneer(),
    allInputs: [],
  };

  function makeRcRemoteReorderCfg(section) {
    const cfg = {
      gridEl: section.gridEl,
      idAttr: "inputId",
      mode: false,
      snapshot: null,
      async saveFn() {
        await saveRcRemoteConfig(section);
      },
      onError(err) {
        if (section.hintEl) {
          section.hintEl.hidden = false;
          section.hintEl.classList.add("is-error");
          section.hintEl.textContent = err.message;
        }
      },
    };
    section.reorderCfg = cfg;
    return cfg;
  }

  rcReorderConfigs.push(makeRcRemoteReorderCfg(RC_YAMAHA), makeRcRemoteReorderCfg(RC_PIONEER));
  for (const cfg of rcReorderConfigs) attachRcGridReorder(cfg.gridEl);

  for (const section of [RC_YAMAHA, RC_PIONEER]) {
    if (!section.moreEl) continue;
    section.moreEl.addEventListener("click", () => {
      try {
        localStorage.setItem(rcMoreStorageKey(section), rcMoreIsOpen(section) ? "0" : "1");
      } catch {
        /* storage unavailable: folding just resets next render */
      }
      applyRcFolding(section);
    });
  }

  function renderRcYamahaVolume(data) {
    const on = (data.power || "").toLowerCase() === "on";
    const vol = Number(data.volume);
    const ready = Boolean(data.reachable) && on && Number.isFinite(vol);
    if (rcYamahaVolumeSlider) {
      if (Number.isFinite(vol) && !rcYamahaVolumeDragging) {
        rcYamahaVolumeSlider.value = String(Math.round(vol));
        if (rcYamahaVolumeValue) rcYamahaVolumeValue.textContent = String(Math.round(vol));
      }
      rcYamahaVolumeSlider.disabled = !ready || rcYamahaBusy;
    }
    if (rcYamahaVolumeDown) rcYamahaVolumeDown.disabled = !ready || rcYamahaBusy;
    if (rcYamahaVolumeUp) rcYamahaVolumeUp.disabled = !ready || rcYamahaBusy;
    if (rcYamahaMute) {
      rcYamahaMute.dataset.allow = ready ? "1" : "0";
      rcYamahaMute.disabled = !ready || rcYamahaBusy;
      const muted = Boolean(data.muted);
      rcYamahaMute.dataset.muted = muted ? "1" : "0";
      rcYamahaMute.setAttribute("aria-pressed", muted ? "true" : "false");
      rcYamahaMute.setAttribute("aria-label", muted ? "Unmute Yamaha" : "Mute Yamaha");
      rcYamahaMute.title = muted ? "Unmute" : "Mute";
    }
    if (rcYamahaOff) rcYamahaOff.disabled = !data.reachable || rcYamahaBusy;
  }

  function renderRcPioneerVolume(data) {
    const on = (data.power || "").toLowerCase() === "on";
    const vol = Number(data.volume);
    const volDb = Number(data.volume_db);
    const ready = Boolean(data.reachable) && on && Number.isFinite(vol);
    if (rcPioneerVolumeSlider) {
      if (Number.isFinite(vol) && !rcPioneerVolumeDragging) {
        rcPioneerVolumeSlider.value = String(Math.round(vol));
        if (rcPioneerVolumeValue) {
          rcPioneerVolumeValue.textContent = formatPioneerVolumeLabel(vol, volDb);
        }
      }
      rcPioneerVolumeSlider.disabled = !ready || rcPioneerBusy;
    }
    if (rcPioneerVolScaleMin) {
      rcPioneerVolScaleMin.textContent = `0 · ${formatPioneerDb(pioneerDbFromPct(0))}`;
    }
    if (rcPioneerVolScaleMax) {
      rcPioneerVolScaleMax.textContent = `100 · ${formatPioneerDb(pioneerDbFromPct(100))}`;
    }
    if (rcPioneerVolumeDown) rcPioneerVolumeDown.disabled = !ready || rcPioneerBusy;
    if (rcPioneerVolumeUp) rcPioneerVolumeUp.disabled = !ready || rcPioneerBusy;
    if (rcPioneerOff) rcPioneerOff.disabled = !data.reachable || rcPioneerBusy;
  }

  function rcIsOn(data) {
    return Boolean(data.reachable) && (data.power || "").toLowerCase() === "on";
  }

  function rcCurrentInputId(data) {
    if (!rcIsOn(data)) return "";
    const hit = (data.all_inputs || []).find((item) => item.selected);
    return hit ? String(hit.id) : "";
  }

  function renderRcYamaha(data) {
    RC_YAMAHA.lastReachable = Boolean(data.reachable);
    rcYamahaAllInputs = data.all_inputs || [];
    RC_YAMAHA.currentInput = rcCurrentInputId(data);
    RC_YAMAHA.currentProgram = rcIsOn(data) ? data.program || "" : "";
    renderRcRemoteStatus(RC_YAMAHA, data, true);
    renderRcSourceGrid(RC_YAMAHA, data);
    renderSoundProgram(data);
    renderRcYamahaVolume(data);
    markActiveRcScene();
    if (rcYamahaHint) {
      rcYamahaHint.hidden = true;
      rcYamahaHint.textContent = "";
      rcYamahaHint.classList.remove("is-error");
    }
    if (!data.reachable && rcYamahaHint) {
      rcYamahaHint.hidden = false;
      rcYamahaHint.classList.add("is-error");
      rcYamahaHint.textContent = data.error || "Receiver not reachable";
    }
  }

  function renderRcPioneer(data) {
    RC_PIONEER.lastReachable = Boolean(data.reachable);
    rcPioneerAllInputs = data.all_inputs || [];
    RC_PIONEER.currentInput = rcCurrentInputId(data);
    renderRcRemoteStatus(RC_PIONEER, data, false);
    renderRcSourceGrid(RC_PIONEER, data);
    renderRcPioneerVolume(data);
    markActiveRcScene();
    if (rcPioneerHint) {
      rcPioneerHint.hidden = true;
      rcPioneerHint.textContent = "";
      rcPioneerHint.classList.remove("is-error");
    }
    if (!data.reachable && rcPioneerHint) {
      rcPioneerHint.hidden = false;
      rcPioneerHint.classList.add("is-error");
      rcPioneerHint.textContent = data.error || "Receiver not reachable";
    }
  }

  function showRcLoadError(section, err) {
    const notFound = err && err.status === 404;
    if (section.retryEl) section.retryEl.hidden = false;
    if (section.gridEl) section.gridEl.replaceChildren();
    section.currentInput = "";
    if (section.kind === "yamaha") section.currentProgram = "";
    markActiveRcScene();
    setRcPill(section, "offline", notFound ? "Needs refresh" : "Offline");
    if (section.statusEl) section.statusEl.textContent = "";
    if (section.moreEl) section.moreEl.hidden = true;
    if (section.hintEl) {
      section.hintEl.hidden = false;
      section.hintEl.classList.add("is-error");
      section.hintEl.textContent = notFound
        ? "Reload this page, then open Receiver Controls again."
        : (err && err.message) || "Receiver not reachable";
    }
    if (section.kind === "yamaha") {
      renderRcYamahaVolume({ reachable: false, power: "standby", muted: false });
      renderSoundProgram({ power: "standby", program: "" });
    } else {
      renderRcPioneerVolume({ reachable: false, power: "standby" });
    }
  }

  async function loadRcYamaha() {
    if (rcYamahaRetry) rcYamahaRetry.hidden = true;
    try {
      const data = await api(RC_YAMAHA.remotePath);
      renderRcYamaha(data);
    } catch (err) {
      showRcLoadError(RC_YAMAHA, err);
      throw err;
    }
  }

  async function loadRcPioneer() {
    if (rcPioneerRetry) rcPioneerRetry.hidden = true;
    try {
      const data = await api(RC_PIONEER.remotePath);
      renderRcPioneer(data);
    } catch (err) {
      showRcLoadError(RC_PIONEER, err);
      throw err;
    }
  }

  function formatPioneerDb(db) {
    if (!Number.isFinite(db)) return null;
    const rounded = Math.round(db * 10) / 10;
    const text = rounded > 0 ? `+${rounded.toFixed(1)}` : rounded.toFixed(1);
    return `${text} dB`;
  }

  function pioneerDbFromPct(pct) {
    const p = Math.max(0, Math.min(100, pct));
    const raw = 1 + Math.round((p / 100) * 80);
    return raw - 81;
  }

  function formatPioneerVolumeLabel(pct, dbFromReceiver) {
    const pctRound = Math.round(pct);
    const db = Number.isFinite(dbFromReceiver) ? dbFromReceiver : pioneerDbFromPct(pct);
    const dbText = formatPioneerDb(db);
    return dbText ? `${pctRound} · ${dbText}` : String(pctRound);
  }

  function pioneerVolumeLabelFromSlider() {
    if (!rcPioneerVolumeSlider) return;
    const vol = Number(rcPioneerVolumeSlider.value);
    if (rcPioneerVolumeValue) {
      rcPioneerVolumeValue.textContent = formatPioneerVolumeLabel(vol, NaN);
    }
  }

  function queueRcYamahaVolumeSave(volume) {
    if (rcYamahaVolumeValue) rcYamahaVolumeValue.textContent = String(volume);
    clearTimeout(rcYamahaVolumeTimer);
    rcYamahaVolumeTimer = setTimeout(() => {
      api(RC_YAMAHA.volumePath, {
        method: "POST",
        body: JSON.stringify({ volume }),
      })
        .then(() => loadRcYamaha())
        .catch((err) => {
          if (!rcYamahaHint) return;
          rcYamahaHint.hidden = false;
          rcYamahaHint.classList.add("is-error");
          rcYamahaHint.textContent = err.message;
        });
    }, 120);
  }

  function commitRcPioneerVolume() {
    if (!rcPioneerVolumeSlider || rcPioneerVolumeSlider.disabled) return;
    const volume = Math.round(Number(rcPioneerVolumeSlider.value));
    clearTimeout(rcPioneerVolumeTimer);
    api(RC_PIONEER.volumePath, {
      method: "POST",
      body: JSON.stringify({ volume }),
    })
      .then(() => loadRcPioneer())
      .catch((err) => {
        if (!rcPioneerHint) return;
        rcPioneerHint.hidden = false;
        rcPioneerHint.classList.add("is-error");
        rcPioneerHint.textContent = err.message;
      });
  }

  async function nudgeRcPioneerVolume(delta) {
    if (!rcPioneerVolumeSlider || rcPioneerVolumeSlider.disabled) return;
    clearTimeout(rcPioneerVolumeTimer);
    if (rcPioneerHint) rcPioneerHint.hidden = true;
    try {
      await api("/api/pioneer/nudge", {
        method: "POST",
        body: JSON.stringify({ delta }),
      });
      await loadRcPioneer();
    } catch (err) {
      if (err.status === 404 && rcPioneerVolumeSlider) {
        const next = Math.max(
          0,
          Math.min(100, Math.round(Number(rcPioneerVolumeSlider.value) + delta)),
        );
        rcPioneerVolumeSlider.value = String(next);
        pioneerVolumeLabelFromSlider();
        commitRcPioneerVolume();
        return;
      }
      if (rcPioneerHint) {
        rcPioneerHint.hidden = false;
        rcPioneerHint.classList.add("is-error");
        rcPioneerHint.textContent =
          err.status === 404
            ? "Pioneer volume API missing — restart winnowtunes, then hard-refresh this page."
            : err.message;
      }
    }
  }

  function openReceiverControlsDialog() {
    renderRcScenes();
    if (receiverControlsDialog && receiverControlsDialog.showModal) {
      receiverControlsDialog.showModal();
    }
    Promise.all([loadRcScenes(), loadRcYamaha(), loadRcPioneer()])
      .then(() => renderRcScenes())
      .catch((err) => {
        renderRcScenes();
        if (err && err.message) showRcScenesHint(err.message, true);
      });
  }

  const themeButton = $("btn-theme");

  function applyThemeLabel() {
    const dark = document.documentElement.dataset.theme === "dark";
    themeButton.textContent = dark ? "Light" : "Dark";
    themeButton.setAttribute("aria-pressed", dark ? "true" : "false");
  }

  applyThemeLabel();
  themeButton.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("coda-theme", next);
    applyThemeLabel();
  });

  const optionsMenu = $("options-menu");

  function closeOptionsMenu() {
    optionsMenu.open = false;
  }

  $("btn-rescan").addEventListener("click", closeOptionsMenu);

  async function openMyRatings() {
    closeOptionsMenu();
    setSource("library");
    searchEl.value = "";
    if (confidenceEl) confidenceEl.value = "";
    libraryView = { artistId: "", artistName: "", albumId: "", albumName: "" };
    if (ratingFilterEl) ratingFilterEl.value = "rated";
    columnPrefs.rating = true;
    saveColumnPrefs();
    renderColumnsPanel();
    applyColumnVisibility();
    try {
      await setSearchMode("songs");
      setStatus("Showing your rated tracks");
    } catch (err) {
      setStatus(err.message, true);
    }
  }

  const btnMyRatings = $("btn-my-ratings");
  if (btnMyRatings) {
    btnMyRatings.addEventListener("click", () => {
      openMyRatings().catch((err) => setStatus(err.message, true));
    });
  }

  // ---- Add to Greatest Hits (upload → review → commit) ----
  const compDialog = $("compilation-dialog");
  const compForm = $("compilation-form");
  const compSummary = $("compilation-summary");
  const compFiles = $("compilation-files");
  const compDrop = $("compilation-drop");
  const compList = $("compilation-list");
  const compError = $("compilation-error");
  const compCommit = $("compilation-commit");
  let compItems = [];
  let compAlbum = null;
  let compNextKey = 1;
  let compUploadChain = Promise.resolve();
  let compBusy = false;

  function compFilenamePart(text) {
    const cleaned = String(text || "")
      .replace(/[\\/:*?"<>|\x00-\x1f]/g, "-")
      .replace(/\s+/g, " ")
      .replace(/-{2,}/g, "-")
      .trim()
      .replace(/^[\s-]+|[\s-]+$/g, "")
      .replace(/^\.+/, "");
    return cleaned || "Unknown";
  }

  function compTargetName(item) {
    const ext = (item.original_name.match(/\.[^.]+$/) || [""])[0].toLowerCase();
    const year = item.year ? String(item.year) : "????";
    return `${compFilenamePart(item.artist)} - ${compFilenamePart(item.title)} - ${year}${ext}`;
  }

  function compReadyItems() {
    return compItems.filter((item) => item.status === "ready");
  }

  function compUpdateSummary() {
    if (!compAlbum) {
      compSummary.textContent = "";
      return;
    }
    const ready = compReadyItems().length;
    compSummary.textContent =
      `${compAlbum.album} · ${compAlbum.track_count} tracks now` +
      (ready ? ` · adding #${compAlbum.next_track}–${compAlbum.next_track + ready - 1}` : "");
    const uploading = compItems.some((item) => item.status === "uploading");
    compCommit.disabled = compBusy || uploading || ready === 0;
    compCommit.textContent = ready
      ? `Add ${ready} song${ready === 1 ? "" : "s"} to album`
      : "Add to album";
  }

  function compRefreshPreviews() {
    let n = compAlbum ? compAlbum.next_track : 0;
    for (const item of compItems) {
      const row = compList.querySelector(`[data-comp-key="${item.key}"]`);
      if (!row) continue;
      const trackEl = row.querySelector(".comp-track");
      const targetEl = row.querySelector(".comp-target");
      const yearWarn = row.querySelector(".comp-warn-year");
      if (item.status === "ready") {
        if (trackEl) trackEl.textContent = `#${n}`;
        if (targetEl) targetEl.textContent = compTargetName(item);
        if (yearWarn) yearWarn.hidden = Boolean(item.year);
        n += 1;
      } else if (trackEl) {
        trackEl.textContent = "";
      }
    }
    compUpdateSummary();
  }

  function compRowHtml(item, index) {
    const head = `
      <div class="comp-row-head">
        <span class="comp-track"></span>
        <span class="comp-source">${escapeHtml(item.original_name)}${
          item.status === "ready"
            ? ` · ${escapeHtml(item.format || "")}${item.duration_secs ? ` · ${formatTime(item.duration_secs)}` : ""}`
            : ""
        }</span>
        <span class="comp-row-tools">
          <button type="button" class="btn tiny ghost" data-comp-act="up" title="Move up"${index === 0 ? " disabled" : ""}>↑</button>
          <button type="button" class="btn tiny ghost" data-comp-act="down" title="Move down"${index === compItems.length - 1 ? " disabled" : ""}>↓</button>
          <button type="button" class="btn tiny ghost" data-comp-act="remove" title="Remove from this batch"${item.status === "uploading" ? " disabled" : ""}>Remove</button>
        </span>
      </div>`;
    if (item.status === "uploading") {
      return `<li class="comp-row" data-comp-key="${item.key}">${head}<p class="dialog-song">Uploading…</p></li>`;
    }
    if (item.status === "error") {
      return `<li class="comp-row is-error" data-comp-key="${item.key}">${head}<p class="dialog-song compilation-error">${escapeHtml(item.error)}</p></li>`;
    }
    const dup = item.duplicate;
    const dupHtml = dup
      ? `<p class="comp-warn">Possible duplicate: ${escapeHtml(dup.artist)} — ${escapeHtml(dup.title)} is already in the library (${escapeHtml(dup.path)}).</p>`
      : "";
    const cands = item.candidates || [];
    return `
      <li class="comp-row" data-comp-key="${item.key}">
        ${head}
        <div class="comp-fields">
          <label class="field"><span>Artist</span><input type="text" data-comp-field="artist" value="${escapeHtml(item.artist)}" required /></label>
          <label class="field"><span>Title</span><input type="text" data-comp-field="title" value="${escapeHtml(item.title)}" required /></label>
          <label class="field"><span>Year</span><input type="number" min="1900" max="2100" data-comp-field="year" value="${item.year ?? ""}" /></label>
          <label class="field"><span>Genre</span><input type="text" data-comp-field="genre" value="${escapeHtml(item.genre)}" /></label>
        </div>
        <div class="comp-row-foot">
          <span class="comp-target"></span>
          <button type="button" class="btn tiny ghost" data-comp-act="lookup"${item.lookingUp ? " disabled" : ""}>${item.lookingUp ? "Looking up…" : "Look up year"}</button>
        </div>
        ${item.lookupNote ? `<p class="dialog-song">${escapeHtml(item.lookupNote)}</p>` : ""}
        ${cands.length ? `<div class="candidates">${cands.slice(0, 5).map(mbCandidateButton).join("")}</div>` : ""}
        <p class="comp-warn comp-warn-year"${item.year ? " hidden" : ""}>No year. The file will be named with ???? and the song won't be marked verified.</p>
        ${dupHtml}
        ${item.commitError ? `<p class="dialog-song compilation-error">${escapeHtml(item.commitError)}</p>` : ""}
      </li>`;
  }

  function compRender() {
    compList.innerHTML = compItems.map(compRowHtml).join("");
    compRefreshPreviews();
  }

  function compShowError(message) {
    compError.hidden = !message;
    compError.textContent = message || "";
  }

  async function compUploadOne(item, file) {
    const body = new FormData();
    body.append("file", file, file.name);
    try {
      const data = await api("/api/compilation/uploads", {
        method: "POST",
        headers: profileHeaders(),
        body,
      });
      if (!compItems.includes(item)) {
        // Dialog was closed or the row removed while uploading.
        api("/api/compilation/uploads", { method: "DELETE", body: JSON.stringify({ ids: [data.id] }) }).catch(() => {});
        return;
      }
      Object.assign(item, data, { status: "ready" });
    } catch (err) {
      item.status = "error";
      item.error = err.message;
    }
    compRender();
  }

  function compAddFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => /\.(mp3|flac)$/i.test(f.name));
    const skipped = (fileList?.length || 0) - files.length;
    compShowError(skipped ? `Skipped ${skipped} file${skipped === 1 ? "" : "s"} that aren't .mp3 or .flac.` : "");
    for (const file of files) {
      const item = {
        key: compNextKey++,
        status: "uploading",
        original_name: file.name,
        artist: "",
        title: "",
        year: null,
        genre: "",
      };
      compItems.push(item);
      compUploadChain = compUploadChain.then(() => compUploadOne(item, file));
    }
    compRender();
  }

  function compDiscardAll() {
    const ids = compReadyItems().map((item) => item.id);
    compItems = [];
    if (ids.length) {
      api("/api/compilation/uploads", { method: "DELETE", body: JSON.stringify({ ids }) }).catch(() => {});
    }
  }

  async function openCompilationDialog() {
    closeOptionsMenu();
    compItems = [];
    compBusy = false;
    compShowError("");
    compFiles.value = "";
    compAlbum = null;
    compRender();
    compSummary.textContent = "Loading album…";
    compDialog.showModal();
    try {
      compAlbum = await api("/api/compilation");
      if (!compAlbum.exists) compShowError(`Album folder not found: music/${compAlbum.folder}`);
    } catch (err) {
      compShowError(err.message);
    }
    compRefreshPreviews();
  }

  async function compLookup(item) {
    if (!item.artist.trim() || !item.title.trim()) {
      item.lookupNote = "Artist and title are required to look up a year.";
      compRender();
      return;
    }
    item.lookingUp = true;
    item.lookupNote = "";
    compRender();
    try {
      const data = await api("/api/compilation/suggest", {
        method: "POST",
        body: JSON.stringify({ artist: item.artist, title: item.title }),
      });
      item.candidates = data.candidates || [];
      if (data.year != null && data.year !== "") {
        item.lookupNote = `MusicBrainz: ${data.year}${data.confidence ? ` · ${data.confidence}` : ""}. Pick a match below to fill the fields.`;
      } else {
        item.lookupNote = item.candidates.length ? "MusicBrainz: pick a match below" : "MusicBrainz: no matching recording";
      }
    } catch (err) {
      item.lookupNote = err.message;
    } finally {
      item.lookingUp = false;
      compRender();
    }
  }

  const btnAddGreatestHits = $("btn-add-greatest-hits");
  if (btnAddGreatestHits && compDialog) {
    btnAddGreatestHits.addEventListener("click", () => {
      openCompilationDialog().catch((err) => setStatus(err.message, true));
    });

    compFiles.addEventListener("change", () => {
      compAddFiles(compFiles.files);
      compFiles.value = "";
    });
    compDrop.addEventListener("dragover", (e) => {
      e.preventDefault();
      compDrop.classList.add("is-dragover");
    });
    compDrop.addEventListener("dragleave", () => compDrop.classList.remove("is-dragover"));
    compDrop.addEventListener("drop", (e) => {
      e.preventDefault();
      compDrop.classList.remove("is-dragover");
      compAddFiles(e.dataTransfer?.files);
    });

    compList.addEventListener("input", (e) => {
      const input = e.target.closest("[data-comp-field]");
      if (!input) return;
      const row = input.closest("[data-comp-key]");
      const item = compItems.find((it) => String(it.key) === row?.dataset.compKey);
      if (!item) return;
      const field = input.dataset.compField;
      if (field === "year") {
        const n = parseInt(input.value, 10);
        item.year = Number.isFinite(n) ? n : null;
      } else {
        item[field] = input.value;
      }
      item.commitError = "";
      compRefreshPreviews();
    });

    compList.addEventListener("click", (e) => {
      const row = e.target.closest("[data-comp-key]");
      if (!row) return;
      const index = compItems.findIndex((it) => String(it.key) === row.dataset.compKey);
      if (index < 0) return;
      const item = compItems[index];
      const cand = e.target.closest(".candidate");
      if (cand) {
        if (cand.dataset.year) item.year = parseInt(cand.dataset.year, 10);
        if (cand.dataset.artist) item.artist = cand.dataset.artist;
        if (cand.dataset.title) item.title = cand.dataset.title;
        compRender();
        return;
      }
      const act = e.target.closest("[data-comp-act]")?.dataset.compAct;
      if (!act) return;
      if (act === "up" && index > 0) {
        [compItems[index - 1], compItems[index]] = [compItems[index], compItems[index - 1]];
        compRender();
      } else if (act === "down" && index < compItems.length - 1) {
        [compItems[index + 1], compItems[index]] = [compItems[index], compItems[index + 1]];
        compRender();
      } else if (act === "remove") {
        compItems.splice(index, 1);
        if (item.status === "ready") {
          api("/api/compilation/uploads", { method: "DELETE", body: JSON.stringify({ ids: [item.id] }) }).catch(() => {});
        }
        compRender();
      } else if (act === "lookup") {
        compLookup(item);
      }
    });

    $("compilation-cancel").addEventListener("click", () => compDialog.close());
    compDialog.addEventListener("close", () => compDiscardAll());

    compForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const ready = compReadyItems();
      if (!ready.length || compBusy) return;
      const missing = ready.find((item) => !item.artist.trim() || !item.title.trim());
      if (missing) {
        compShowError(`Artist and title are required (${missing.original_name}).`);
        return;
      }
      compBusy = true;
      compShowError("");
      ready.forEach((item) => (item.commitError = ""));
      compUpdateSummary();
      compCommit.textContent = "Adding…";
      try {
        const data = await api("/api/compilation/commit", {
          method: "POST",
          body: JSON.stringify({
            items: ready.map((item) => ({
              id: item.id,
              artist: item.artist,
              title: item.title,
              year: item.year,
              genre: item.genre,
            })),
          }),
        });
        const added = data.added || [];
        compItems = compItems.filter((item) => item.status !== "ready");
        compDialog.close();
        const first = added[0]?.track;
        const last = added[added.length - 1]?.track;
        showLookupResult({
          title: `Added ${added.length} song${added.length === 1 ? "" : "s"} to ${data.album?.album || "the album"}`,
          detail: added.length
            ? `Tracks #${first}${last !== first ? `–${last}` : ""}: ${added.map((a) => `${a.artist} — ${a.title}`).join(", ")}`
            : "",
          tone: "success",
        });
        setStatus(`Added ${added.length} song${added.length === 1 ? "" : "s"} to Greatest Hits`);
        await loadGenreFilterOptions();
        await loadSongs();
      } catch (err) {
        const errors = err.detail?.errors || {};
        for (const item of ready) {
          if (errors[item.id]) item.commitError = errors[item.id];
        }
        compShowError(err.message);
        compRender();
        try {
          compAlbum = await api("/api/compilation");
        } catch {
          // keep the previous numbers
        }
      } finally {
        compBusy = false;
        compRefreshPreviews();
      }
    });
  }

  const btnReceiverControls = $("btn-receiver-controls");
  if (btnReceiverControls) {
    btnReceiverControls.addEventListener("click", () => {
      closeOptionsMenu();
      openReceiverControlsDialog();
    });
  }

  if (rcEditToggle) rcEditToggle.addEventListener("click", () => enterRcEditMode());
  if (rcEditCancel) rcEditCancel.addEventListener("click", () => cancelRcEditMode());
  if (rcEditSave) {
    rcEditSave.addEventListener("click", () => {
      saveRcEditMode().catch((err) => showRcScenesHint(err.message, true));
    });
  }

  if (rcSceneAdd) {
    rcSceneAdd.addEventListener("click", () => {
      createRcScene().catch((err) => showRcScenesHint(err.message, true));
    });
  }

  if (receiverControlsDialog) {
    receiverControlsDialog.addEventListener("close", () => cancelRcEditMode());
  }

  if (rcScenesSection) {
    rcScenesSection.addEventListener("click", (e) => {
      const saveBtn = e.target.closest('[data-rc-action="save-scene-settings"]');
      if (saveBtn) {
        const cell = saveBtn.closest(".receiver-scene-cell");
        if (cell) {
          saveRcSceneSettings(cell).catch((err) => showRcScenesHint(err.message, true));
        }
        return;
      }
      const editBtn = e.target.closest(".receiver-scene-edit");
      if (editBtn) {
        e.preventDefault();
        e.stopPropagation();
        const cell = editBtn.closest(".receiver-scene-cell");
        const panel = cell && cell.querySelector(".receiver-source-settings");
        if (panel) panel.open = true;
        return;
      }
      const btn = e.target.closest(".rc-scene-btn");
      if (!btn || btn.disabled) return;
      const sceneId = btn.dataset.sceneId;
      if (!sceneId) return;
      runRcScene(sceneId).catch((err) => showRcScenesHint(err.message, true));
    });
  }

  if (rcYamahaRetry) {
    rcYamahaRetry.addEventListener("click", () => {
      loadRcYamaha().catch(() => {});
    });
  }
  if (rcPioneerRetry) {
    rcPioneerRetry.addEventListener("click", () => {
      loadRcPioneer().catch(() => {});
    });
  }

  $("btn-directions").addEventListener("click", () => {
    closeOptionsMenu();
    $("directions-dialog").showModal();
  });

  const SEEN_DIRECTIONS_KEY = "coda.seenDirections";
  const directionsDialog = $("directions-dialog");
  if (directionsDialog) {
    directionsDialog.addEventListener("close", () => {
      localStorage.setItem(SEEN_DIRECTIONS_KEY, "1");
    });
    if (!localStorage.getItem(SEEN_DIRECTIONS_KEY)) {
      directionsDialog.showModal();
    }
  }

  $("btn-library-stats").addEventListener("click", () => {
    closeOptionsMenu();
    $("stats-dialog").showModal();
    loadLibraryStats();
  });

  $("btn-database").addEventListener("click", () => {
    openDatabase();
  });

  $("db-tables").addEventListener("click", (e) => {
    const button = e.target.closest("[data-table]");
    if (!button || button.dataset.table === dbName) return;
    dbName = button.dataset.table;
    dbOffset = 0;
    resetDbSearch();
    renderDbTables();
    loadDbPage();
  });

  $("db-search").addEventListener("input", () => {
    clearTimeout(dbSearchTimer);
    dbSearchTimer = setTimeout(() => {
      dbQuery = $("db-search").value;
      dbOffset = 0;
      loadDbPage();
    }, 200);
  });

  $("db-prev").addEventListener("click", () => {
    dbOffset = Math.max(0, dbOffset - DB_PAGE);
    loadDbPage();
  });

  $("db-next").addEventListener("click", () => {
    dbOffset += DB_PAGE;
    loadDbPage();
  });

  document.addEventListener("click", (e) => {
    if (!optionsMenu.open || optionsMenu.contains(e.target)) return;
    closeOptionsMenu();
  });

  if (rcYamahaOff) {
    rcYamahaOff.addEventListener("click", async () => {
      if (rcYamahaOff.disabled || rcYamahaBusy) return;
      rcYamahaOff.disabled = true;
      if (rcYamahaHint) rcYamahaHint.hidden = true;
      try {
        await api(RC_YAMAHA.powerPath, {
          method: "POST",
          body: JSON.stringify({ on: false }),
        });
        await loadRcYamaha();
      } catch (err) {
        if (rcYamahaHint) {
          rcYamahaHint.hidden = false;
          rcYamahaHint.classList.add("is-error");
          rcYamahaHint.textContent = err.message;
        }
        rcYamahaOff.disabled = false;
      }
    });
  }

  if (rcPioneerOff) {
    rcPioneerOff.addEventListener("click", async () => {
      if (rcPioneerOff.disabled || rcPioneerBusy) return;
      rcPioneerOff.disabled = true;
      if (rcPioneerHint) rcPioneerHint.hidden = true;
      try {
        await api(RC_PIONEER.powerPath, {
          method: "POST",
          body: JSON.stringify({ on: false }),
        });
        await loadRcPioneer();
      } catch (err) {
        if (rcPioneerHint) {
          rcPioneerHint.hidden = false;
          rcPioneerHint.classList.add("is-error");
          rcPioneerHint.textContent = err.message;
        }
        rcPioneerOff.disabled = false;
      }
    });
  }

  if (rcPioneerVolumeSlider) {
    const endPioneerDrag = () => {
      rcPioneerVolumeDragging = false;
      commitRcPioneerVolume();
    };
    rcPioneerVolumeSlider.addEventListener("pointerdown", () => {
      rcPioneerVolumeDragging = true;
      clearTimeout(rcPioneerVolumeTimer);
    });
    rcPioneerVolumeSlider.addEventListener("pointerup", endPioneerDrag);
    rcPioneerVolumeSlider.addEventListener("pointercancel", endPioneerDrag);
    rcPioneerVolumeSlider.addEventListener("input", pioneerVolumeLabelFromSlider);
  }
  if (rcPioneerVolumeDown) {
    rcPioneerVolumeDown.addEventListener("click", () => nudgeRcPioneerVolume(-1));
  }
  if (rcPioneerVolumeUp) {
    rcPioneerVolumeUp.addEventListener("click", () => nudgeRcPioneerVolume(1));
  }

  async function selectSoundProgram(program, button) {
    sound2ch.disabled = true;
    sound7ch.disabled = true;
    if (rcYamahaHint) rcYamahaHint.hidden = true;
    try {
      await api("/api/yamaha/program", {
        method: "POST",
        body: JSON.stringify({ program }),
      });
      await loadRcYamaha();
    } catch (err) {
      if (rcYamahaHint) {
        rcYamahaHint.hidden = false;
        rcYamahaHint.classList.add("is-error");
        rcYamahaHint.textContent = err.message;
      }
      button.disabled = false;
      if (button !== sound2ch) sound2ch.disabled = false;
      if (button !== sound7ch) sound7ch.disabled = false;
    }
  }

  if (sound2ch) {
    sound2ch.addEventListener("click", () => {
      if (!sound2ch.classList.contains("is-active")) selectSoundProgram(SOUND_2CH, sound2ch);
    });
  }
  if (sound7ch) {
    sound7ch.addEventListener("click", () => {
      if (!sound7ch.classList.contains("is-active")) selectSoundProgram(SOUND_7CH, sound7ch);
    });
  }

  if (rcYamahaVolumeSlider) {
    rcYamahaVolumeSlider.addEventListener("pointerdown", () => {
      rcYamahaVolumeDragging = true;
    });
    const endYamahaDrag = () => {
      rcYamahaVolumeDragging = false;
    };
    rcYamahaVolumeSlider.addEventListener("pointerup", endYamahaDrag);
    rcYamahaVolumeSlider.addEventListener("pointercancel", endYamahaDrag);
    rcYamahaVolumeSlider.addEventListener("input", () => {
      const volume = Number(rcYamahaVolumeSlider.value);
      if (!Number.isFinite(volume)) return;
      queueRcYamahaVolumeSave(volume);
    });
  }
  function nudgeRcYamahaVolume(delta) {
    if (!rcYamahaVolumeSlider || rcYamahaVolumeSlider.disabled) return;
    const next = Math.max(0, Math.min(100, Math.round(Number(rcYamahaVolumeSlider.value) + delta)));
    rcYamahaVolumeSlider.value = String(next);
    queueRcYamahaVolumeSave(next);
  }
  if (rcYamahaVolumeDown) {
    rcYamahaVolumeDown.addEventListener("click", () => nudgeRcYamahaVolume(-1));
  }
  if (rcYamahaVolumeUp) {
    rcYamahaVolumeUp.addEventListener("click", () => nudgeRcYamahaVolume(1));
  }
  if (rcYamahaMute) {
    rcYamahaMute.addEventListener("click", async () => {
      if (rcYamahaMute.disabled || rcYamahaBusy) return;
      const turnOn = rcYamahaMute.dataset.muted !== "1";
      rcYamahaMute.disabled = true;
      if (rcYamahaHint) rcYamahaHint.hidden = true;
      try {
        await api(RC_YAMAHA.mutePath, {
          method: "POST",
          body: JSON.stringify({ on: turnOn }),
        });
        await loadRcYamaha();
      } catch (err) {
        if (rcYamahaHint) {
          rcYamahaHint.hidden = false;
          rcYamahaHint.classList.add("is-error");
          rcYamahaHint.textContent = err.message;
        }
        rcYamahaMute.disabled = false;
      }
    });
  }

  applyBrowserVolume(readBrowserVolumePct());
  if (browserVolumeSlider) {
    browserVolumeSlider.addEventListener("input", () => {
      const volume = Number(browserVolumeSlider.value);
      if (!Number.isFinite(volume)) return;
      saveBrowserVolume(volume);
    });
  }
  function nudgeBrowserVolume(delta) {
    if (!browserVolumeSlider || browserVolume.hidden) return;
    const next = Math.max(0, Math.min(100, Math.round(Number(browserVolumeSlider.value) + delta)));
    saveBrowserVolume(next);
  }
  if (browserVolumeDown) browserVolumeDown.addEventListener("click", () => nudgeBrowserVolume(-1));
  if (browserVolumeUp) browserVolumeUp.addEventListener("click", () => nudgeBrowserVolume(1));

  const savedOutput = localStorage.getItem(OUTPUT_STORAGE_KEY);
  outputSelect.value = savedOutput === "up2stream" ? "up2stream" : "browser";
  lastOutput = outputSelect.value;
  syncOutputUi();
  initSourceTabs();
  loadPlayerConfig();

  renderColumnsPanel();
  applyColumnVisibility();
  const radioSearchForm = $("radio-search-form");
  const radioSearchInput = $("radio-search");
  const radioStatus = $("radio-status");
  const radioResults = $("radio-results");
  const radioFavorites = $("radio-favorites");
  let radioHits = [];
  let radioSaved = [];

  function stationDetail(station) {
    const bits = [station.country, station.codec, station.tags].filter(Boolean);
    if (station.hls) bits.push("HLS");
    return bits.join(" · ");
  }

  function stationRow(station, { saved = false } = {}) {
    const playing = currentStation && currentStation.stream_url === station.stream_url;
    const id = saved ? station.id : station.stationuuid || "";
    return `
      <div class="radio-row${playing ? " is-playing" : ""}" data-radio-id="${escapeHtml(id)}" data-radio-saved="${saved ? "1" : "0"}">
        <div class="radio-meta">
          <strong>${escapeHtml(station.name)}</strong>
          <span>${escapeHtml(stationDetail(station))}</span>
        </div>
        <div class="radio-actions">
          <button type="button" class="btn tiny" data-radio-action="play">Play</button>
          ${saved
            ? `<button type="button" class="btn tiny" data-radio-action="remove">Remove</button>`
            : `<button type="button" class="btn tiny" data-radio-action="save">Save</button>`}
        </div>
      </div>`;
  }

  function renderRadio() {
    radioFavorites.innerHTML = radioSaved.length
      ? radioSaved.map((station) => stationRow(station, { saved: true })).join("")
      : `<p class="device-host">No saved stations.</p>`;
    radioResults.innerHTML = radioHits.map((station) => stationRow(station)).join("");
  }

  function stationFromRow(row) {
    const id = row.dataset.radioId;
    if (row.dataset.radioSaved === "1") {
      return radioSaved.find((station) => station.id === id);
    }
    return radioHits.find((station) => (station.stationuuid || "") === id);
  }

  function showRadioStatus(message, isError = false) {
    radioStatus.hidden = !message;
    radioStatus.textContent = message || "";
    radioStatus.classList.toggle("is-error", isError);
  }

  async function loadRadioFavorites() {
    const data = await api("/api/radio/favorites");
    radioSaved = data.stations || [];
    renderRadio();
  }

  const toBuyList = $("to-buy");
  const toBuySection = $("to-buy-section");
  const toBuyToggle = $("btn-to-buy-toggle");
  let toBuy = [];
  let toBuyExpanded = false;

  function applyToBuyCollapsed() {
    if (!toBuySection || !toBuyToggle) return;
    toBuySection.classList.toggle("is-collapsed", !toBuyExpanded);
    toBuyToggle.setAttribute("aria-expanded", toBuyExpanded ? "true" : "false");
    toBuyToggle.textContent = toBuyExpanded ? "−" : "+";
    toBuyToggle.title = toBuyExpanded ? "Hide to buy list" : "Show to buy list";
    toBuyToggle.setAttribute(
      "aria-label",
      toBuyExpanded ? "Hide to buy list" : "Show to buy list"
    );
  }

  function renderToBuy() {
    if (!toBuyList) return;
    toBuyList.innerHTML = toBuy.length
      ? toBuy.map((item) => `
        <div class="radio-row" data-buy-id="${escapeHtml(item.id)}">
          <div class="radio-meta">
            <strong>${escapeHtml(item.artist)} — ${escapeHtml(item.title)}</strong>
            <span>${escapeHtml(item.station || "")}</span>
          </div>
          <div class="radio-actions">
            <button type="button" class="btn tiny" data-buy-action="remove">Remove</button>
          </div>
        </div>`).join("")
      : `<p class="device-host">No songs to buy.</p>`;
  }

  async function loadToBuy() {
    const data = await api("/api/library/to-buy");
    toBuy = data.items || [];
    renderToBuy();
  }

  if (nowBoxLookup) {
    nowBoxLookup.addEventListener("click", async () => {
      const query = radioNowQuery;
      if (!query || !query.artist || !query.title) return;
      nowBoxLookup.disabled = true;
      try {
        const data = await api("/api/radio/library-check", {
          method: "POST",
          body: JSON.stringify(query),
        });
        if (data.found) {
          showOwnPrompt("You Own This Track", { tone: "owned" });
        } else {
          const buyArtist = data.buy_artist || query.artist;
          const buyTitle = data.buy_title || query.title;
          radioNowQuery = { ...query, artist: buyArtist, title: buyTitle };
          const named = buyTitle && buyTitle !== query.title ? `\n${buyArtist} — ${buyTitle}` : "";
          showOwnPrompt(`You Don't Own This Track, Add it to buy list?${named}`, { ask: true, tone: "missing" });
        }
      } catch (err) {
        showOwnPrompt(err.message, { tone: "missing" });
      } finally {
        nowBoxLookup.disabled = false;
      }
    });
  }

  if (nowBoxOwnAdd) {
    nowBoxOwnAdd.addEventListener("click", async () => {
      const query = radioNowQuery;
      if (!query || !query.artist || !query.title) return;
      nowBoxOwnAdd.disabled = true;
      try {
        const data = await api("/api/radio/library-check", {
          method: "POST",
          body: JSON.stringify({ ...query, add: true }),
        });
        if (data.found) {
          showOwnPrompt("You Own This Track", { tone: "owned" });
        } else if (data.added) {
          const item = data.item || {};
          const line = [item.artist, item.title].filter(Boolean).join(" — ");
          showOwnPrompt(line ? `Added to the buy list\n${line}` : "Added to the buy list", { tone: "missing" });
          await loadToBuy();
        } else {
          showOwnPrompt("Already on the buy list", { tone: "missing" });
        }
      } catch (err) {
        showOwnPrompt(err.message, { tone: "missing" });
      } finally {
        nowBoxOwnAdd.disabled = false;
      }
    });
  }

  const nowBoxOwnDismiss = $("now-box-own-dismiss");
  if (nowBoxOwnDismiss) {
    nowBoxOwnDismiss.addEventListener("click", () => clearOwnPrompt());
  }

  if (toBuyToggle) {
    toBuyToggle.addEventListener("click", () => {
      toBuyExpanded = !toBuyExpanded;
      applyToBuyCollapsed();
    });
    applyToBuyCollapsed();
  }

  if (toBuyList) {
    toBuyList.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-buy-action='remove']");
      if (!btn) return;
      const row = btn.closest("[data-buy-id]");
      const id = row && row.dataset.buyId;
      if (!id) return;
      try {
        await api(`/api/library/to-buy/${encodeURIComponent(id)}`, { method: "DELETE" });
        await loadToBuy();
      } catch (err) {
        setStatus(err.message, true);
      }
    });
  }

  let radioNowTimer = null;
  let radioNowToken = 0;
  let radioNowKey = "";

  function stopRadioNowPlaying() {
    radioNowToken += 1;
    radioNowKey = "";
    if (radioNowTimer) {
      clearTimeout(radioNowTimer);
      radioNowTimer = null;
    }
  }

  function emptyNowArt() {
    return `<span class="art art-now art-empty" aria-hidden="true"></span>`;
  }

  function applyRadioNowPlaying(station, data) {
    if (!currentStation || currentStation.stream_url !== station.stream_url) return;
    const track = data && data.track;
    if (!track || (!track.artist && !track.title)) return;
    const key = String(track.performance_id || `${track.artist}|${track.title}`);
    if (key === radioNowKey) return;
    radioNowKey = key;
    clearOwnPrompt();
    const queryArtist = track.query_artist || track.artist || "";
    const queryTitle = track.query_title || track.title || "";
    radioNowQuery = queryArtist && queryTitle
      ? { artist: queryArtist, title: queryTitle, station: station.name || "" }
      : null;
    renderNowPlayingBox({
      title: track.title || station.name || "",
      album: track.album || "",
      year: track.year,
      artist: track.artist || "",
      kicker: station.name || "Now Playing",
      lookup: Boolean(radioNowQuery),
      artHtml: track.art
        ? `<img class="art art-now" alt="" src="${escapeHtml(track.art)}" />`
        : emptyNowArt(),
    });
    saveNowPlaying();
    const line = [track.artist, track.title].filter(Boolean).join(" — ");
    if (line) setStatus(line);
  }

  function startRadioNowPlaying(station) {
    stopRadioNowPlaying();
    const token = radioNowToken;
    const tick = async () => {
      if (token !== radioNowToken || !currentStation || currentStation.stream_url !== station.stream_url) return;
      let again = false;
      try {
        const data = await api(`/api/radio/now-playing?stream_url=${encodeURIComponent(station.stream_url)}`);
        if (token !== radioNowToken || !currentStation || currentStation.stream_url !== station.stream_url) return;
        if (data && data.available) {
          again = true;
          applyRadioNowPlaying(station, data);
        }
      } catch {
        again = true;
      }
      if (again && token === radioNowToken && currentStation && currentStation.stream_url === station.stream_url) {
        radioNowTimer = setTimeout(tick, 25000);
      }
    };
    tick();
  }

  async function playStation(station) {
    if (!station) return;
    if (
      !(await ensureOutputChosen({
        houseDisabled: Boolean(station.hls),
        houseReason: "This station can only play on this device",
      }))
    ) {
      return;
    }
    if (station.hls && outputIsRemote()) {
      setStatus("This station uses HLS and cannot play on the speakers", true);
      return;
    }
    await stopPlayback({ notifyDevice: outputIsRemote() });
    const data = await api("/api/radio/play", {
      method: "POST",
      body: JSON.stringify({
        name: station.name,
        stream_url: station.stream_url,
        stationuuid: station.stationuuid || null,
        output: outputIsRemote() ? "up2stream" : "browser",
        hls: Boolean(station.hls),
      }),
    });
    currentStation = station;
    playingId = null;
    isPaused = false;
    setNowPlayingLabel(station.name);
    renderNowPlayingBox({
      title: station.name || "",
      kicker: station.name || "Now Playing",
      artHtml: emptyNowArt(),
    });
    playerBar.hidden = false;
    scrubber.disabled = true;
    timeElapsed.textContent = "LIVE";
    timeDuration.textContent = "";
    syncPauseButton();
    renderRadio();
    saveNowPlaying();
    if (!outputIsRemote()) {
      player.src = data.stream_url;
      await player.play();
    }
    startRadioNowPlaying(station);
  }

  radioSearchForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = radioSearchInput.value.trim();
    if (!q) return;
    showRadioStatus("Searching…");
    try {
      const data = await api(`/api/radio/search?q=${encodeURIComponent(q)}`);
      radioHits = data.stations || [];
      renderRadio();
      showRadioStatus(radioHits.length ? "" : "No stations found");
    } catch (err) {
      showRadioStatus(err.message, true);
    }
  });

  async function onRadioClick(e) {
    const btn = e.target.closest("[data-radio-action]");
    if (!btn) return;
    const row = btn.closest("[data-radio-id]");
    const station = row && stationFromRow(row);
    if (!station) return;
    try {
      if (btn.dataset.radioAction === "play") {
        await playStation(station);
      } else if (btn.dataset.radioAction === "save") {
        await api("/api/radio/favorites", {
          method: "POST",
          body: JSON.stringify(station),
        });
        await loadRadioFavorites();
        setStatus(`Saved ${station.name}`);
      } else if (btn.dataset.radioAction === "remove") {
        await api(`/api/radio/favorites/${encodeURIComponent(station.id)}`, { method: "DELETE" });
        await loadRadioFavorites();
      }
    } catch (err) {
      setStatus(err.message, true);
    }
  }

  radioResults.addEventListener("click", onRadioClick);
  radioFavorites.addEventListener("click", onRadioClick);

  const youtubeSearchForm = $("youtube-search-form");
  const youtubeSearchInput = $("youtube-search");
  const youtubeResults = $("youtube-results");
  const youtubeForm = $("youtube-form");
  const youtubeUrl = $("youtube-url");
  const youtubeStatus = $("youtube-status");
  let youtubeHits = [];

  function showYoutubeStatus(message, isError = false) {
    youtubeStatus.hidden = !message;
    youtubeStatus.textContent = message || "";
    youtubeStatus.classList.toggle("is-error", isError);
  }

  function showYoutubeNowPlaying(video, { paused = false } = {}) {
    const label = video.channel ? `${video.channel} — ${video.title}` : video.title;
    setNowPlayingLabel(label);
    const videoId = String(video.id || "").replace(/[^A-Za-z0-9_-]/g, "");
    renderNowPlayingBox({
      title: video.title || "",
      artist: video.channel || "",
      artHtml: videoId
        ? `<img class="art art-now" alt="" src="https://i.ytimg.com/vi/${videoId}/hqdefault.jpg" />`
        : `<span class="art art-now art-empty" aria-hidden="true"></span>`,
    });
    playerBar.hidden = false;
    playingId = null;
    isPaused = paused;
    scrubbing = false;
    resetScrubber();
    if (video.duration_secs) {
      remoteDurationSecs = video.duration_secs;
      scrubber.max = String(video.duration_secs);
      timeDuration.textContent = formatTime(video.duration_secs);
    }
    syncPauseButton();
    if (libraryTableMode === "tracks") renderRows();
    renderQueue();
    renderRadio();
    renderYoutubeResults();
    saveNowPlaying();
  }

  function youtubeDetail(video) {
    const bits = [video.channel, video.duration_secs ? formatTime(video.duration_secs) : ""].filter(
      Boolean
    );
    return bits.join(" · ");
  }

  function youtubeRow(video) {
    const playing = currentYoutube && currentYoutube.id === video.id;
    const thumb = video.id
      ? `https://i.ytimg.com/vi/${String(video.id).replace(/[^A-Za-z0-9_-]/g, "")}/hqdefault.jpg`
      : "";
    return `
      <div class="radio-row youtube-result${playing ? " is-playing" : ""}" data-youtube-id="${escapeHtml(video.id)}">
        ${thumb ? `<img class="youtube-thumb" alt="" src="${escapeHtml(thumb)}" />` : ""}
        <div class="radio-meta">
          <strong>${escapeHtml(video.title || "YouTube")}</strong>
          <span>${escapeHtml(youtubeDetail(video))}</span>
        </div>
        <div class="radio-actions">
          <button type="button" class="btn tiny" data-youtube-action="play">Play</button>
        </div>
      </div>`;
  }

  function renderYoutubeResults() {
    if (!youtubeResults) return;
    youtubeResults.innerHTML = youtubeHits.length
      ? youtubeHits.map((video) => youtubeRow(video)).join("")
      : "";
  }

  function youtubeFromRow(row) {
    const id = row.dataset.youtubeId;
    return youtubeHits.find((video) => video.id === id);
  }

  async function playYoutube(url, { videoId = "" } = {}) {
    if (!(await ensureOutputChosen())) return;
    if (outputIsRemote() && !selectedDeviceNames().length) {
      showYoutubeStatus("Select at least one house location", true);
      return;
    }
    const playBtn = $("youtube-play");
    if (playBtn) playBtn.disabled = true;
    showYoutubeStatus("Preparing…");
    if (outputIsRemote() && selectedDeviceNames().length > 1) {
      up2Hint.classList.remove("is-error");
      up2Hint.textContent = "Joining speakers…";
    }
    try {
      await stopPlayback({ notifyDevice: outputIsRemote() });
      const epoch = playbackEpoch;
      const playBody = {
        output: outputIsRemote() ? "up2stream" : "browser",
        media_base_url: window.location.origin,
      };
      const id = String(videoId || "").replace(/[^A-Za-z0-9_-]/g, "");
      if (id) playBody.video_id = id;
      else playBody.url = url;
      const data = await api("/api/youtube/play", {
        method: "POST",
        body: JSON.stringify(playBody),
      });
      if (epoch !== playbackEpoch) {
        showYoutubeStatus("");
        return;
      }
      currentYoutube = {
        id: data.id,
        title: data.title,
        channel: data.channel || "",
        duration_secs: data.duration_secs,
        speakerStream: Boolean(data.speaker_stream),
        streamStart: 0,
        url: url || `https://www.youtube.com/watch?v=${encodeURIComponent(data.id)}`,
      };
      currentStation = null;
      showYoutubeNowPlaying(currentYoutube);
      if (outputIsRemote()) {
        ignoreRemoteStopUntil = Date.now() + (currentYoutube.speakerStream ? 15000 : 4000);
        remotePlayStartedAt = Date.now();
        up2Hint.classList.remove("is-error");
        up2Hint.textContent = "Waiting for speaker to fetch the track…";
        startRemotePoll();
      } else {
        stopRemotePoll();
        player.src = data.media_path;
        await player.play();
      }
      showYoutubeStatus("");
    } catch (err) {
      showYoutubeStatus(err.message, true);
      setStatus(err.message, true);
    } finally {
      if (playBtn) playBtn.disabled = false;
    }
  }

  const youtubeSearchClearBtn = $("btn-youtube-search-clear");

  function applyYoutubeSearchClear() {
    if (youtubeSearchClearBtn && youtubeSearchInput) {
      youtubeSearchClearBtn.hidden = !youtubeSearchInput.value;
    }
  }

  function clearYoutubeSearch() {
    if (youtubeSearchInput) youtubeSearchInput.value = "";
    youtubeHits = [];
    renderYoutubeResults();
    showYoutubeStatus("");
    applyYoutubeSearchClear();
    if (youtubeSearchInput) youtubeSearchInput.focus();
  }

  if (youtubeSearchInput) {
    youtubeSearchInput.addEventListener("input", applyYoutubeSearchClear);
    applyYoutubeSearchClear();
  }

  if (youtubeSearchClearBtn) {
    youtubeSearchClearBtn.addEventListener("click", clearYoutubeSearch);
  }

  if (youtubeSearchForm) {
    youtubeSearchForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = youtubeSearchInput.value.trim();
      if (!q) return;
      showYoutubeStatus("Searching…");
      try {
        const data = await api(`/api/youtube/search?q=${encodeURIComponent(q)}`);
        youtubeHits = data.videos || [];
        renderYoutubeResults();
        showYoutubeStatus(youtubeHits.length ? "" : "No videos found");
      } catch (err) {
        showYoutubeStatus(err.message, true);
      }
    });
  }

  async function onYoutubeClick(e) {
    const btn = e.target.closest("[data-youtube-action]");
    if (!btn || btn.dataset.youtubeAction !== "play") return;
    const row = btn.closest("[data-youtube-id]");
    const video = row && youtubeFromRow(row);
    if (!video) return;
    try {
      await playYoutube("", { videoId: video.id });
    } catch (err) {
      showYoutubeStatus(err.message, true);
      setStatus(err.message, true);
    }
  }

  if (youtubeResults) youtubeResults.addEventListener("click", onYoutubeClick);

  youtubeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const url = youtubeUrl.value.trim();
    if (!url) return;
    playYoutube(url).catch((err) => {
      showYoutubeStatus(err.message, true);
      setStatus(err.message, true);
    });
  });

  function restoreLibraryNowPlaying(saved) {
    if (saved.songId) {
      const idx = queue.findIndex((item) => item.id === saved.songId);
      if (idx >= 0 && idx !== queueIndex) {
        queueIndex = idx;
        saveQueue();
      } else if (idx >= 0) {
        queueIndex = idx;
      }
    }
    if (queueIndex < 0 || queueIndex >= queue.length) return false;
    const song = songFromQueueItem(queue[queueIndex]);
    if (saved.duration_secs && !song.duration_secs) song.duration_secs = saved.duration_secs;
    queueActivated = true;
    showNowPlaying(song, { paused: true });
    return true;
  }

  function restoreRadioNowPlaying(saved) {
    const station = saved.station;
    if (!station || !station.stream_url) return false;
    currentStation = station;
    playingId = null;
    isPaused = true;
    const card = saved.card || {};
    if (card.lookup && card.artist && card.title) {
      radioNowQuery = { artist: card.artist, title: card.title, station: station.name || "" };
    }
    renderNowPlayingBox({
      title: card.title || station.name || "",
      album: card.album || "",
      year: card.year || "",
      artist: card.artist || "",
      kicker: card.kicker || station.name || "Now Playing",
      lookup: Boolean(card.lookup),
      artHtml: card.art
        ? `<img class="art art-now" alt="" src="${escapeHtml(card.art)}" />`
        : emptyNowArt(),
    });
    playerBar.hidden = false;
    scrubber.disabled = true;
    timeElapsed.textContent = "LIVE";
    timeDuration.textContent = "";
    syncPauseButton();
    renderRadio();
    placePlayerBar();
    return true;
  }

  function restoreYoutubeNowPlaying(saved) {
    const video = saved.video;
    if (!video || !video.id) return false;
    currentYoutube = video;
    currentStation = null;
    showYoutubeNowPlaying(video, { paused: true });
    return true;
  }

  async function reattachRemotePlayback() {
    let data;
    try {
      data = await api("/api/player/playback");
    } catch {
      return;
    }
    const status = String(data.status || "stop").toLowerCase();
    const sessionProfile = data.session_profile_id || data.profile_id || "";
    if (sessionProfile && sessionProfile !== profileId) {
      return;
    }
    const songId = data.song_id || "";
    const remaining = Array.isArray(data.queue) ? data.queue.filter(Boolean) : [];
    const live = status === "play" || status === "pause" || status === "loading" || status === "load";
    if (songId) {
      if (typeof stopRadioNowPlaying === "function") stopRadioNowPlaying();
      currentStation = null;
      currentYoutube = null;
      await selectHouseOutputQuietly();
      await adoptHouseQueue(songId, remaining, data.queue_items);
      if (!playingId && !songId) return;
      isPaused = status !== "play";
      ignoreRemoteStopUntil = Date.now() + 4000;
      remotePlayStartedAt = Date.now();
      startRemotePoll();
      syncPauseButton();
      updateRowPlayButtons();
      return;
    }
    if (!outputIsRemote()) return;
    if (currentStation || currentYoutube) {
      if (!live) return;
      isPaused = status !== "play";
      ignoreRemoteStopUntil = Date.now() + 4000;
      remotePlayStartedAt = Date.now();
      if (currentStation) {
        if (!isPaused) startRadioNowPlaying(currentStation);
      } else {
        startRemotePoll();
      }
      syncPauseButton();
      updateRowPlayButtons();
      return;
    }
    if (!live) return;
    isPaused = status !== "play";
    ignoreRemoteStopUntil = Date.now() + 4000;
    remotePlayStartedAt = Date.now();
    startRemotePoll();
    syncPauseButton();
    updateRowPlayButtons();
  }

  function restoreSession() {
    const saved = loadNowPlaying();
    let restored = false;
    if (saved) {
      if (saved.kind === "radio") restored = restoreRadioNowPlaying(saved);
      else if (saved.kind === "youtube") restored = restoreYoutubeNowPlaying(saved);
      else restored = restoreLibraryNowPlaying(saved);
    }
    if (!restored && queue.length) {
      playerBar.hidden = false;
      placePlayerBar();
    }
    reattachRemotePlayback().catch(() => {});
  }

  function bindPlayerDock() {
    const sync = () => syncPlayerDock();
    [nowBox, playerBar, queuePanel].forEach((el) => {
      if (!el) return;
      const mo = new MutationObserver(sync);
      mo.observe(el, { attributes: true, attributeFilter: ["hidden", "class"] });
    });
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(sync);
      if (playerDock) ro.observe(playerDock);
      if (nowBox) ro.observe(nowBox);
      if (playerBar) ro.observe(playerBar);
      if (queuePanel) ro.observe(queuePanel);
    }
    const mql = window.matchMedia(DOCK_QUERY);
    if (mql.addEventListener) mql.addEventListener("change", sync);
    else mql.addListener(sync);
    const widgetMql = window.matchMedia(WIDGET_QUERY);
    if (widgetMql.addEventListener) widgetMql.addEventListener("change", sync);
    else widgetMql.addListener(sync);
    window.addEventListener("orientationchange", sync);
    const toggleDock = () => setPlayerDockCollapsed(!playerDockCollapsed);
    if (dockToggle) dockToggle.addEventListener("click", toggleDock);
    if (dockToggleBar) dockToggleBar.addEventListener("click", toggleDock);
    const outputBar = $("output-bar");
    if (outputBar) {
      outputBar.addEventListener("toggle", () => {
        if (outputBar.open && document.documentElement.classList.contains("player-docked")) {
          setPlayerDockCollapsed(true);
        }
      });
    }
    sync();
  }

  window.addEventListener("pagehide", flushQueueKeepalive);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushQueueKeepalive();
  });

  async function loadProfiles() {
    if (!profileSelect) return;
    try {
      const data = await api("/api/profiles");
      const list = data.profiles || [];
      profileSelect.innerHTML = list
        .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name || p.id)}</option>`)
        .join("");
      if (list.some((p) => p.id === profileId)) {
        profileSelect.value = profileId;
      } else if (list.length) {
        profileId = list[0].id;
        localStorage.setItem(PROFILE_STORAGE_KEY, profileId);
        profileSelect.value = profileId;
      }
    } catch {
      profileSelect.innerHTML = `<option value="jeff">Jeff</option>`;
    }
  }

  async function onProfileChange() {
    if (!profileSelect) return;
    const next = profileSelect.value;
    if (!next || next === profileId) return;
    profileId = next;
    localStorage.setItem(PROFILE_STORAGE_KEY, profileId);
    queue = [];
    queueIndex = -1;
    queueRevision = 0;
    await loadQueueFromServer();
    renderQueue();
    loadSongs().catch((err) => setStatus(err.message, true));
    loadToBuy().catch(() => {});
    if (outputIsRemote()) loadPlayerConfig();
  }

  if (profileSelect) {
    profileSelect.addEventListener("change", () => {
      onProfileChange().catch((err) => setStatus(err.message, true));
    });
  }

  void (async () => {
    await loadProfiles();
    await loadQueueFromServer();
    renderQueue();
    bindPlayerDock();
    restoreSession();
    loadRadioFavorites().catch((err) => showRadioStatus(err.message, true));
    loadToBuy().catch((err) => showRadioStatus(err.message, true));
    await loadGenreFilterOptions();
    loadSongs();
  })();
})();

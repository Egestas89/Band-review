(() => {
  "use strict";

  const state = {
    data: null,
    context: null,
    currentSongIndex: 0,
    buffers: null,
    bufferSongIndex: -1,
    sources: [],
    gains: [],
    panners: [],
    master: null,
    limiter: null,
    playing: false,
    offset: 0,
    startedAt: 0,
    stopping: false,
    advancing: false,
    exporting: false,
    trackMix: []
  };

  const $ = (id) => document.getElementById(id);

  function setStatus(message, isError = false) {
    $("status").textContent = message;
    $("status").classList.toggle("error", isError);
  }

  function formatTime(seconds) {
    const value = Math.max(0, Number(seconds) || 0);
    const minutes = Math.floor(value / 60);
    const rest = Math.floor(value % 60);
    return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }

  function gainFromDb(db) {
    return db <= -60 ? 0 : Math.pow(10, db / 20);
  }

  function panText(value) {
    const pan = Number(value);
    if (pan < 0) return `L${Math.abs(pan)}`;
    if (pan > 0) return `R${pan}`;
    return "C";
  }

  function updatePanVisual(input, output) {
    const value = Math.max(-100, Math.min(100, Number(input.value) || 0));
    const position = (value + 100) / 2;
    const base = "#394149";
    const active = "#e7a23b";
    if (value < 0) {
      input.style.background = `linear-gradient(to right, ${base} 0%, ${base} ${position}%, ${active} ${position}%, ${active} 50%, ${base} 50%, ${base} 100%)`;
    } else if (value > 0) {
      input.style.background = `linear-gradient(to right, ${base} 0%, ${base} 50%, ${active} 50%, ${active} ${position}%, ${base} ${position}%, ${base} 100%)`;
    } else {
      input.style.background = `linear-gradient(to right, ${base} 0%, ${base} 100%)`;
    }
    output.textContent = panText(value);
  }

  async function loadMetadata() {
    const response = await fetch("./data.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`data.json: HTTP ${response.status}`);
    state.data = await response.json();
    document.title = `${state.data.project_name} - Band Review`;
    $("projectName").textContent = state.data.project_name;
    const defaultMix = state.data.default_mix || {};
    $("masterGain").value = Number(defaultMix.master_gain_db || 0);
    $("masterValue").textContent = `${Number($("masterGain").value).toFixed(1)} dB`;
    $("limiter").checked = defaultMix.limiter_enabled !== false;
    renderSongs();
    if (state.data.songs.length) selectSong(0);
  }

  function renderSongs() {
    const list = $("songList");
    list.replaceChildren();
    state.data.songs.forEach((song, index) => {
      const button = document.createElement("button");
      button.className = "song-button";
      button.innerHTML = `<strong>${String(song.number).padStart(2, "0")}</strong><span class="song-title"></span><span class="song-duration">${formatTime(song.duration)}</span>`;
      button.querySelector(".song-title").textContent = song.name;
      button.addEventListener("click", () => selectSong(index));
      list.append(button);
    });
  }

  function selectSong(index) {
    if (!state.data || !state.data.songs.length) return;
    stop(false);
    state.currentSongIndex = Math.max(0, Math.min(index, state.data.songs.length - 1));
    state.buffers = null;
    state.bufferSongIndex = -1;
    const song = state.data.songs[state.currentSongIndex];
    state.trackMix = song.tracks.map((track) => ({
      gain_db: Number(track.gain_db || 0),
      mute: Boolean(track.mute),
      solo: Boolean(track.solo),
      pan: Number(track.pan || 0)
    }));
    $("songNumber").textContent = `Skladba ${String(song.number).padStart(2, "0")}`;
    $("songName").textContent = song.name;
    $("seekSlider").max = Math.max(0.01, song.duration);
    $("seekSlider").value = 0;
    document.querySelectorAll(".song-button").forEach((button, row) => {
      button.classList.toggle("active", row === state.currentSongIndex);
    });
    renderTracks(song);
    drawWaveform(song);
    updateTime();
    setStatus("Skladba je připravena. Stiskněte Play.");
  }

  function renderTracks(song) {
    const list = $("trackList");
    const template = $("trackTemplate");
    list.replaceChildren();
    song.tracks.forEach((track, index) => {
      const row = template.content.firstElementChild.cloneNode(true);
      row.querySelector(".track-channel").textContent = `CH${String(track.channel).padStart(2, "0")}`;
      row.querySelector(".track-name").textContent = track.name || `CH${String(track.channel).padStart(2, "0")}`;
      const gain = row.querySelector(".track-gain");
      const gainValue = row.querySelector(".track-gain-value");
      gain.value = state.trackMix[index].gain_db;
      gainValue.textContent = `${Number(gain.value).toFixed(1)} dB`;
      gain.addEventListener("input", () => {
        state.trackMix[index].gain_db = Number(gain.value);
        gainValue.textContent = `${Number(gain.value).toFixed(1)} dB`;
        applyMix();
      });
      const mute = row.querySelector(".track-mute");
      const solo = row.querySelector(".track-solo");
      mute.setAttribute("aria-pressed", String(state.trackMix[index].mute));
      solo.setAttribute("aria-pressed", String(state.trackMix[index].solo));
      mute.addEventListener("click", () => {
        state.trackMix[index].mute = !state.trackMix[index].mute;
        mute.setAttribute("aria-pressed", String(state.trackMix[index].mute));
        applyMix();
      });
      solo.addEventListener("click", () => {
        state.trackMix[index].solo = !state.trackMix[index].solo;
        solo.setAttribute("aria-pressed", String(state.trackMix[index].solo));
        applyMix();
      });
      const pan = row.querySelector(".track-pan");
      const panValue = row.querySelector(".track-pan-value");
      pan.value = Number.isFinite(state.trackMix[index].pan)
        ? state.trackMix[index].pan
        : 0;
      updatePanVisual(pan, panValue);
      pan.addEventListener("input", () => {
        state.trackMix[index].pan = Number(pan.value);
        updatePanVisual(pan, panValue);
        applyMix();
      });
      list.append(row);
    });
  }

  function drawWaveform(song) {
    const canvas = $("waveform");
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(320, canvas.clientWidth);
    const height = canvas.clientHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    const context = canvas.getContext("2d");
    context.scale(ratio, ratio);
    context.fillStyle = "#f5f7f8";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "#d3d9df";
    context.beginPath();
    context.moveTo(0, height / 2);
    context.lineTo(width, height / 2);
    context.stroke();
    const waveform = song.waveform || {};
    const minimum = waveform.minimum || [];
    const maximum = waveform.maximum || [];
    if (!minimum.length || minimum.length !== maximum.length) return;
    context.strokeStyle = "#1878c9";
    context.beginPath();
    minimum.forEach((low, index) => {
      const x = minimum.length === 1 ? width / 2 : index * width / (minimum.length - 1);
      context.moveTo(x, height / 2 - Number(maximum[index]) * height * 0.42);
      context.lineTo(x, height / 2 - Number(low) * height * 0.42);
    });
    context.stroke();
  }

  async function activate() {
    if (!state.context) {
      state.context = new (window.AudioContext || window.webkitAudioContext)();
      state.master = state.context.createGain();
      state.limiter = state.context.createDynamicsCompressor();
      state.master.connect(state.limiter);
      state.limiter.connect(state.context.destination);
      applyMaster();
    }
    await state.context.resume();
    $("activation").classList.add("hidden");
    setStatus("Band Review je aktivní.");
  }

  async function loadCurrentSong() {
    await loadSongBuffers(state.currentSongIndex);
  }

  function stopSources() {
    state.stopping = true;
    state.sources.forEach((source) => {
      try { source.stop(); } catch (_) {}
      source.disconnect();
    });
    state.sources = [];
    state.gains = [];
    state.panners = [];
    state.stopping = false;
  }

  function currentOffset() {
    if (!state.playing) return state.offset;
    const duration = state.data.songs[state.currentSongIndex].duration;
    return Math.min(duration, state.offset + state.context.currentTime - state.startedAt);
  }

  async function playFrom(seconds) {
    if (!state.context) {
      setStatus("Nejprve klikněte na „Spustit Band Review“.", true);
      return;
    }
    try {
      await state.context.resume();
      await loadCurrentSong();
      stopSources();
      const song = state.data.songs[state.currentSongIndex];
      state.offset = Math.max(0, Math.min(Number(seconds) || 0, Math.max(0, song.duration - 0.01)));
      const when = state.context.currentTime + 0.05;
      state.startedAt = when;
      state.sources = state.buffers.map((buffer, index) => {
        const source = state.context.createBufferSource();
        const gain = state.context.createGain();
        const panner = state.context.createStereoPanner();
        source.buffer = buffer;
        source.connect(gain);
        gain.connect(panner);
        panner.connect(state.master);
        source.start(when, Math.min(state.offset, Math.max(0, buffer.duration - 0.01)));
        state.gains[index] = gain;
        state.panners[index] = panner;
        return source;
      });
      state.playing = true;
      applyMix();
      setStatus(`Přehrávám: ${song.name}`);
    } catch (error) {
      setStatus(error.message, true);
    }
  }

  function pause() {
    if (!state.playing) return;
    state.offset = currentOffset();
    state.playing = false;
    stopSources();
    updateTime();
    setStatus("Pozastaveno.");
  }

  function stop(showStatus = true) {
    if (state.playing) stopSources();
    state.playing = false;
    state.offset = 0;
    updateTime();
    if (showStatus) setStatus("Zastaveno.");
  }

  function applyMix() {
    if (!state.context) return;
    const anySolo = state.trackMix.some((mix) => mix.solo && !mix.mute);
    state.trackMix.forEach((mix, index) => {
      const audible = !mix.mute && (!anySolo || mix.solo);
      if (state.gains[index]) {
        state.gains[index].gain.setTargetAtTime(
          audible ? gainFromDb(mix.gain_db) : 0,
          state.context.currentTime,
          0.01
        );
      }
      if (state.panners[index]) {
        state.panners[index].pan.setTargetAtTime(mix.pan / 100, state.context.currentTime, 0.01);
      }
    });
  }

  function applyMaster() {
    if (!state.context || !state.master || !state.limiter) return;
    state.master.gain.setTargetAtTime(gainFromDb(Number($("masterGain").value)), state.context.currentTime, 0.01);
    const enabled = $("limiter").checked;
    state.limiter.threshold.value = enabled ? -1 : 0;
    state.limiter.knee.value = enabled ? 6 : 0;
    state.limiter.ratio.value = enabled ? 20 : 1;
    state.limiter.attack.value = enabled ? 0.003 : 0;
    state.limiter.release.value = enabled ? 0.12 : 0;
  }

  function safeFileName(value) {
    const normalized = String(value || "Song")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[\\/:*?"<>|]+/g, "")
      .trim();
    return normalized || "Song";
  }

  function floatChunkToInt16(channel, start, end) {
    const output = new Int16Array(end - start);
    for (let index = start; index < end; index += 1) {
      const sample = Math.max(-1, Math.min(1, channel[index] || 0));
      output[index - start] = sample < 0 ? sample * 32768 : sample * 32767;
    }
    return output;
  }

  async function loadSongBuffers(songIndex) {
    if (state.buffers && state.bufferSongIndex === songIndex) return state.buffers;
    const song = state.data.songs[songIndex];
    state.buffers = [];
    state.bufferSongIndex = songIndex;
    try {
      for (let index = 0; index < song.tracks.length; index += 1) {
        setStatus(`Na\u010d\u00edt\u00e1m skladbu ${songIndex + 1} / ${state.data.songs.length}, stopa ${index + 1} / ${song.tracks.length}...`);
        const response = await fetch(new URL(song.tracks[index].path, location.href));
        if (!response.ok) throw new Error(`${song.tracks[index].path}: HTTP ${response.status}`);
        state.buffers.push(await state.context.decodeAudioData(await response.arrayBuffer()));
      }
      return state.buffers;
    } catch (error) {
      state.buffers = null;
      state.bufferSongIndex = -1;
      const offline = navigator.onLine ? "" : " Audio nen\u00ed ulo\u017een\u00e9 v telefonu a p\u0159ipojen\u00ed nen\u00ed dostupn\u00e9.";
      throw new Error(`Skladbu nelze na\u010d\u00edst.${offline} ${error.message}`);
    }
  }

  function currentMixForSong(songIndex) {
    const song = state.data.songs[songIndex];
    return song.tracks.map((track, index) => {
      const current = state.trackMix[index];
      if (current) {
        return {
          gain_db: Number(current.gain_db || 0),
          mute: Boolean(current.mute),
          solo: Boolean(current.solo),
          pan: Number(current.pan || 0)
        };
      }
      return {
        gain_db: Number(track.gain_db || 0),
        mute: Boolean(track.mute),
        solo: Boolean(track.solo),
        pan: Number(track.pan || 0)
      };
    });
  }

  async function renderMixToMp3(song, buffers, mixList, progressPrefix) {
    if (!buffers || !buffers.length) {
      throw new Error("Pro skladbu nejsou na\u010dten\u00e1 audio data.");
    }
    const sampleRate = buffers[0].sampleRate;
    const frameCount = Math.max(...buffers.map((buffer) => buffer.length));
    const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineContext) throw new Error("Prohl\u00ed\u017ee\u010d nepodporuje offline audio mix.");
    const offline = new OfflineContext(2, frameCount, sampleRate);
    const master = offline.createGain();
    const limiter = offline.createDynamicsCompressor();
    master.gain.value = gainFromDb(Number($("masterGain").value));
    const limiterEnabled = $("limiter").checked;
    limiter.threshold.value = limiterEnabled ? -1 : 0;
    limiter.knee.value = limiterEnabled ? 6 : 0;
    limiter.ratio.value = limiterEnabled ? 20 : 1;
    limiter.attack.value = limiterEnabled ? 0.003 : 0;
    limiter.release.value = limiterEnabled ? 0.12 : 0;
    master.connect(limiter);
    limiter.connect(offline.destination);

    const anySolo = mixList.some((mix) => mix.solo && !mix.mute);
    buffers.forEach((buffer, index) => {
      const mix = mixList[index] || { gain_db: 0, mute: false, solo: false, pan: 0 };
      const audible = !mix.mute && (!anySolo || mix.solo);
      const source = offline.createBufferSource();
      const gain = offline.createGain();
      const panner = offline.createStereoPanner();
      source.buffer = buffer;
      gain.gain.value = audible ? gainFromDb(mix.gain_db) : 0;
      panner.pan.value = Math.max(-1, Math.min(1, Number(mix.pan || 0) / 100));
      source.connect(gain);
      gain.connect(panner);
      panner.connect(master);
      source.start(0);
    });

    const rendered = await offline.startRendering();
    const left = rendered.getChannelData(0);
    const right = rendered.getChannelData(1);
    const encoder = new window.lamejs.Mp3Encoder(2, sampleRate, 320);
    const chunks = [];
    const blockSize = 1152;
    for (let offset = 0; offset < rendered.length; offset += blockSize) {
      const end = Math.min(rendered.length, offset + blockSize);
      const encoded = encoder.encodeBuffer(
        floatChunkToInt16(left, offset, end),
        floatChunkToInt16(right, offset, end)
      );
      if (encoded.length) chunks.push(new Uint8Array(encoded));
      if (offset % (blockSize * 100) === 0) {
        const percent = Math.round(end * 100 / rendered.length);
        setStatus(`${progressPrefix}: ${percent} %`);
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
    const flushed = encoder.flush();
    if (flushed.length) chunks.push(new Uint8Array(flushed));
    if (!chunks.length) throw new Error("MP3 enkod\u00e9r nevytvo\u0159il \u017e\u00e1dn\u00e1 data.");
    return new Blob(chunks, { type: "audio/mpeg" });
  }

  function triggerDownload(blob, song) {
    const link = document.createElement("a");
    const number = String(song.number).padStart(2, "0");
    const fileName = `${number} - ${safeFileName(song.name)}_mix.mp3`;
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    return fileName;
  }

  async function exportSongMixes(songIndexes, button, label) {
    if (state.exporting) return;
    state.exporting = true;
    const exportButtons = [$("downloadMixButton"), $("downloadAllMixesButton")].filter(Boolean);
    exportButtons.forEach((item) => { item.disabled = true; });
    try {
      if (!state.context) {
        throw new Error("Nejprve klikn\u011bte na Spustit Band Review.");
      }
      if (!window.lamejs || typeof window.lamejs.Mp3Encoder !== "function") {
        throw new Error("MP3 enkod\u00e9r nen\u00ed dostupn\u00fd. Zkontrolujte soubor lame.min.js.");
      }
      stop(false);
      await state.context.resume();
      const originalSongIndex = state.currentSongIndex;
      const mixList = currentMixForSong(originalSongIndex);
      let completed = 0;
      for (const songIndex of songIndexes) {
        const song = state.data.songs[songIndex];
        setStatus(`${label}: p\u0159ipravuji ${completed + 1} / ${songIndexes.length} - ${song.name}`);
        const buffers = await loadSongBuffers(songIndex);
        const blob = await renderMixToMp3(
          song,
          buffers,
          mixList,
          `${label}: k\u00f3duji ${completed + 1} / ${songIndexes.length}`
        );
        triggerDownload(blob, song);
        completed += 1;
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      setStatus(`${label}: hotovo, sta\u017eeno ${completed} MP3 soubor\u016f.`);
    } catch (error) {
      setStatus(`MP3 export selhal: ${error.message}`, true);
    } finally {
      state.exporting = false;
      exportButtons.forEach((item) => { item.disabled = false; });
    }
  }

  async function downloadCurrentMix() {
    await exportSongMixes([state.currentSongIndex], $("downloadMixButton"), "MP3 mix");
  }

  async function downloadAllMixes() {
    const indexes = state.data.songs.map((_, index) => index);
    await exportSongMixes(indexes, $("downloadAllMixesButton"), "MP3 export v\u0161ech skladeb");
  }

  async function advanceAfterEnd() {
    if (state.advancing) return;
    const nextIndex = state.currentSongIndex + 1;
    if (!$("autoNext").checked || nextIndex >= state.data.songs.length) {
      setStatus(nextIndex >= state.data.songs.length ? "Konec seznamu skladeb." : "Skladba skončila.");
      return;
    }
    state.advancing = true;
    try {
      selectSong(nextIndex);
      await playFrom(0);
    } finally {
      state.advancing = false;
    }
  }

  function updateTime() {
    if (!state.data || !state.data.songs.length) return;
    const duration = state.data.songs[state.currentSongIndex].duration;
    if (state.playing) {
      const position = currentOffset();
      $("seekSlider").value = position;
      if (position >= duration - 0.01) {
        state.playing = false;
        state.offset = duration;
        stopSources();
        $("seekSlider").value = duration;
        setTimeout(advanceAfterEnd, 0);
      }
    } else {
      $("seekSlider").value = state.offset;
    }
    $("timeDisplay").textContent = `${formatTime(Number($("seekSlider").value))} / ${formatTime(duration)}`;
  }

  async function registerWorker() {
    if (!("serviceWorker" in navigator)) throw new Error("Tento prohlížeč nepodporuje service worker.");
    return navigator.serviceWorker.register("./service-worker.js", { scope: "./" });
  }

  async function downloadOffline() {
    if (!window.isSecureContext) {
      setStatus("Offline režim vyžaduje HTTPS nebo localhost.", true);
      return;
    }
    const container = $("cacheProgress");
    const bar = $("progressBar");
    const text = $("progressText");
    container.hidden = false;
    bar.value = 0;
    try {
      await registerWorker();
      const cache = await caches.open(state.data.cache_name);
      const files = [...new Set(state.data.offline_files)];
      for (let index = 0; index < files.length; index += 1) {
        const url = new URL(files[index], location.href);
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) throw new Error(`${files[index]}: HTTP ${response.status}`);
        await cache.put(url, response.clone());
        const complete = index + 1;
        const percent = Math.round(complete * 100 / files.length);
        bar.value = percent;
        text.textContent = `Ukládám ${complete} / ${files.length} souborů (${percent} %)`;
      }
      localStorage.setItem(`${state.data.cache_name}:offline`, "1");
      setStatus("Hotovo. Band Review je uložený v telefonu pro offline použití.");
    } catch (error) {
      setStatus(`Některý soubor se nepodařilo uložit: ${error.message}`, true);
    }
  }

  async function deleteOffline() {
    try {
      await caches.delete(state.data.cache_name);
      Object.keys(localStorage)
        .filter((key) => key.startsWith(state.data.cache_name))
        .forEach((key) => localStorage.removeItem(key));
      $("cacheProgress").hidden = true;
      setStatus("Data Band Review byla z telefonu smazána.");
    } catch (error) {
      setStatus(`Data se nepodařilo smazat: ${error.message}`, true);
    }
  }

  $("activateButton").addEventListener("click", activate);
  $("playButton").addEventListener("click", () => playFrom(state.offset));
  $("pauseButton").addEventListener("click", pause);
  $("stopButton").addEventListener("click", () => stop());
  $("downloadMixButton").addEventListener("click", downloadCurrentMix);
  $("downloadAllMixesButton").addEventListener("click", downloadAllMixes);
  $("seekSlider").addEventListener("input", () => {
    state.offset = Number($("seekSlider").value);
    updateTime();
  });
  $("seekSlider").addEventListener("change", () => {
    if (state.playing) playFrom(Number($("seekSlider").value));
  });
  $("masterGain").addEventListener("input", () => {
    $("masterValue").textContent = `${Number($("masterGain").value).toFixed(1)} dB`;
    applyMaster();
  });
  $("limiter").addEventListener("change", applyMaster);
  $("downloadButton").addEventListener("click", downloadOffline);
  $("deleteButton").addEventListener("click", deleteOffline);
  window.addEventListener("resize", () => {
    if (state.data && state.data.songs.length) drawWaveform(state.data.songs[state.currentSongIndex]);
  });

  setInterval(updateTime, 100);
  loadMetadata().catch((error) => {
    $("projectName").textContent = "Band Review nelze načíst";
    setStatus(`Chyba metadata: ${error.message}. Otevřete web přes HTTP/HTTPS, ne file://.`, true);
  });
  if ("serviceWorker" in navigator && window.isSecureContext) registerWorker().catch(() => {});
})();

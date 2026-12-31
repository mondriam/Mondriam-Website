// Enlace compartido de YouTube, Google Drive o URL HTTPS del MP4.
// Deja el campo vacío para usar el video de public/.
export const videoLinks = {
  royale: 'https://youtu.be/4E_C7crM25E',
  porto: 'https://youtu.be/u-a70bKpZUI',
  jaco: 'https://youtu.be/qktdeArG340',
  erc: 'https://youtu.be/_t9pXSpsXVg',
  expectativa: 'https://youtu.be/us-3_EcanBI',
  respiro: 'https://youtu.be/l_P3s2MDBm8'
}

export function resolveVideo(link) {
  if (!link.trim()) return null
  const url = new URL(link.trim())
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Se requiere una URL HTTPS pública')
  const host = url.hostname.replace(/^(www|m)\./, '')
  if (['youtube.com', 'youtube-nocookie.com', 'youtu.be'].includes(host)) {
    const id = host === 'youtu.be' ? url.pathname.slice(1) :
      url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]
    if (!/^[\w-]{11}$/.test(id || '')) throw new Error('Enlace de YouTube no reconocido')
    return {
      embed: 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0&controls=1&fs=1',
      href: 'https://www.youtube.com/watch?v=' + id,
      provider: 'YouTube'
    }
  }
  if (host === 'drive.google.com') {
    const id = url.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] || url.searchParams.get('id')
    if (!/^[\w-]+$/.test(id || '')) throw new Error('Se requiere el enlace de un archivo de Drive')
    const preview = new URL('https://drive.google.com/file/d/' + id + '/preview')
    if (url.searchParams.has('resourcekey')) preview.searchParams.set('resourcekey', url.searchParams.get('resourcekey'))
    return {embed: preview.href, href: url.href, provider: 'Google Drive'}
  }
  if (!url.pathname.toLowerCase().endsWith('.mp4')) throw new Error('Se requiere un archivo MP4')
  return {href: url.href, provider: 'MP4'}
}

const originals = {
  royale: 'Park Royale 2022-4k.mp4',
  porto: 'Porto Cedros 2022-4k.mp4',
  jaco: 'Jaco Village 4k.mp4'
}

function localPlayer(video, bar, key, english, fallback) {
  const wrapper = document.createElement('div')
  wrapper.className = 'local-player'
  wrapper.append(bar, video)
  const hd = '../videos-locales/' + key + '.mp4'
  const quality = document.createElement('div')
  quality.className = 'film-quality'
  quality.setAttribute('role', 'group')
  quality.setAttribute('aria-label', english ? 'Quality' : 'Calidad')
  bar.append(quality)
  let resume
  function switchTo(uhd) {
    resume ??= {time: video.currentTime, paused: video.paused, speed: video.playbackRate}
    video.autoplay = false
    video.src = uhd ? '../Videos/' + encodeURIComponent(originals[key]) : hd
    for (const button of quality.children) {
      button.setAttribute('aria-pressed', (button.dataset.height === '2160') === uhd)
      button.disabled = true
    }
  }
  if (originals[key]) {
    for (const height of [1080, 2160]) {
      const button = document.createElement('button')
      button.dataset.height = height
      button.textContent = height === 2160 ? '4K' : '1080p'
      button.title = height === 2160 ? '3840 × 2160' : '1920 × 1080'
      button.setAttribute('aria-pressed', height === 1080)
      button.onclick = () => {
        if (button.getAttribute('aria-pressed') !== 'true') switchTo(height === 2160)
      }
      quality.append(button)
    }
  } else quality.textContent = '1080p'
  video.onloadedmetadata = () => {
    if (!resume) return
    video.currentTime = Math.min(resume.time, video.duration)
    video.playbackRate = resume.speed
    if (!resume.paused && video.isConnected) video.play().catch(() => {})
    resume = null
    for (const button of quality.children) button.disabled = false
  }
  video.onerror = () => {
    if (video.getAttribute('src') !== hd) {
      quality.textContent = english ? '4K unavailable · 1080p' : '4K no disponible · 1080p'
      switchTo(false)
    } else {
      if (wrapper.matches(':fullscreen')) document.exitFullscreen()
      wrapper.replaceWith(bar, fallback())
      bar.replaceChildren(bar.querySelector('a'))
    }
  }
  if (document.fullscreenEnabled && wrapper.requestFullscreen) {
    const expand = document.createElement('button')
    expand.className = 'film-expand'
    expand.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg>'
    const update = () => {
      const full = wrapper.matches(':fullscreen')
      expand.querySelector('path').setAttribute('d', full ?
        'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5' : 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5')
      expand.title = full ? (english ? 'Exit fullscreen' : 'Salir de pantalla completa') :
        (english ? 'Fullscreen' : 'Pantalla completa')
      expand.setAttribute('aria-label', expand.title)
      reveal()
    }
    let timer
    function reveal() {
      wrapper.classList.remove('idle')
      clearTimeout(timer)
      if (wrapper.matches(':fullscreen')) timer = setTimeout(() => wrapper.classList.add('idle'), 2400)
    }
    wrapper.onpointermove = wrapper.onpointerdown = wrapper.onkeydown = reveal
    wrapper.onfullscreenchange = update
    expand.onclick = async () => {
      if (wrapper.matches(':fullscreen')) await document.exitFullscreen()
      else await wrapper.requestFullscreen().catch(() => video.controlsList?.remove('nofullscreen'))
    }
    update()
    video.controlsList?.add('nofullscreen')
    bar.append(expand)
  }
  video.src = hd
  return wrapper
}

export function projectPlayer(key, title, local, poster, english) {
  let source
  try {
    source = resolveVideo(videoLinks[key])
  } catch (error) {
    console.warn(title, error.message)
  }
  const container = document.createDocumentFragment()
  const bar = document.createElement('div')
  bar.className = 'player-bar'
  if (source) {
    const a = document.createElement('a')
    a.href = source.href
    a.target = '_blank'
    a.rel = 'noopener'
    a.className = 'external-film'
    a.textContent = (english ? 'Open in ' : 'Abrir en ') + source.provider + ' ↗'
    bar.append(a)
    container.append(bar)
  }
  // A file:// page has no HTTP referrer for the YouTube iframe.
  if (source?.embed && location.protocol !== 'file:') {
    const frame = document.createElement('iframe')
    frame.title = title
    frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'
    frame.allowFullscreen = true
    frame.referrerPolicy = 'strict-origin-when-cross-origin'
    const embed = new URL(source.embed)
    if (source.provider === 'YouTube') {
      embed.searchParams.set('hl', english ? 'en' : 'es')
      const hint = document.createElement('span')
      hint.className = 'film-hint'
      const resolution = originals[key] ? '2160p (4K)' : key === 'erc' ? '1080p' : ''
      hint.textContent = (english ? '⚙ Quality' : '⚙ Calidad') +
        (resolution ? ' → ' + resolution : '')
      bar.append(hint)
    }
    frame.src = embed.href
    container.append(frame)
  } else {
    const video = document.createElement('video')
    video.controls = true
    video.playsInline = true
    video.autoplay = true
    video.poster = poster
    video.setAttribute('aria-label', title)
    if (source?.embed) {
      // Local copies live beside dist, outside the published site and Git.
      // A standalone download can still open the original on YouTube.
      container.append(localPlayer(video, bar, key, english, () => {
        const link = document.createElement('a')
        link.href = source.href
        link.target = '_blank'
        link.rel = 'noopener'
        const cover = document.createElement('img')
        cover.src = poster
        cover.alt = (english ? 'Watch on ' : 'Ver en ') + source.provider + ' · ' + title
        link.append(cover)
        return link
      }))
      return container
    } else if (source) {
      video.addEventListener('error', () => { video.src = local }, {once:true})
      video.src = source.href
    } else video.src = local
    container.append(video)
  }
  return container
}

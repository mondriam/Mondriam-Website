import './digital.css'

const groups = [
  {
    label: ["Tours virtuales","Virtual tours"],
    action: ["Abrir tour","Open tour"],
    copy: ["Elige dónde detenerte. Recorre una marina, entra en una casa o descubre cómo se conecta un proyecto con su entorno.","Choose where to stop. Explore a marina, step inside a house or see how a development fits into its surroundings."],
    items: [
      ["Porto Cedros", 'https://mondriam.github.io/Porto_Cedros/', 'digital/0.jpg'],
      ["Casa Katu", 'https://mondriam.github.io/Casa_Katu/', 'digital/1.jpg'],
      [["Jacó Village · Plan maestro","Jacó Village · Master plan"], 'https://mondriam.github.io/Master_Plan_Jaco_Village/', 'digital/2.jpg'],
      ["La Lima Free Zone", 'https://mondriam.github.io/llfz-mobile/', 'digital/3.jpg'],
      [["Apartamento frente al mar","Oceanfront apartment"], 'https://itch.io/embed-upload/4963317?color=333333', 'digital/4.jpg']
    ]
  },
  {
    label: ["3D interactivo","Interactive 3D"],
    action: ["Explorar en 3D","Explore in 3D"],
    copy: ["Muévete libremente por la vivienda y comprueba la escala de cada espacio desde tu propio punto de vista.","Move freely through a home and experience the scale of each space from your own point of view."],
    items: [
      [["Casa de dos plantas","Two-story home"], 'https://itch.io/embed-upload/18430971?color=333333', 'digital/6.jpg'],
      [["Recorrido de apartamento","Apartment walkthrough"], 'https://itch.io/embed-upload/19658690?color=333333', 'digital/5.jpg']
    ]
  },
  {
    label: ["Desarrollo web","Web development"],
    action: ["Visitar sitio","Visit website"],
    copy: ["Diseñamos sitios para que cada visitante pueda encontrar lo que busca, desde un espacio industrial hasta una consulta médica.","We design websites that help visitors find what they need, from industrial space to a medical appointment."],
    items: [
      ["La Lima Free Zone", 'https://www.lalimafreezone.com/', 'digital/7.jpg'],
      ["Casino Concorde", 'https://www.casinoconcorde.co.cr/', 'digital/8.jpg'],
      ["Radifax", 'https://www.radifaxcr.com/', 'digital/9.jpg'],
      ["Xsportmedic", 'https://www.xsportmedic.com/', 'digital/10.jpg'],
      ["Dr. Santiago Manzanal", 'https://www.drsantiagomanzanal.com/', 'digital/11.jpg']
    ]
  },
  {
    label: ["Realidad virtual","Virtual reality"],
    video: true,
    action: ["Reproducir demo","Play demo"],
    copy: ["Así se recorre un proyecto con un visor Oculus Rift. Mira la demostración de un minuto sin necesidad de usar un visor.","See how a project looks through an Oculus Rift headset in this one-minute demo. No headset required."],
    items: [
      ["Oculus Rift", 'oculus-rift-demo.mp4', 'realidad-sm.webp']
    ]
  }
]

export function digitalPortfolio(t) {
  const tabs = document.querySelector('.digital-tabs')
  const preview = document.querySelector('.digital-preview')
  const action = preview.querySelector('.digital-action')
  const list = document.querySelector('.digital-list')
  let category = location.hash === '#realidad-virtual' ? groups.findIndex(g => g.video) : 0
  let selected = 0
  const arrow = '<svg aria-hidden="true"><use href="#upRight"/></svg>'
  const play = '<svg aria-hidden="true"><use href="#play"/></svg>'
  const stage = document.createElement('div')
  stage.className = 'digital-stage'
  preview.before(stage)
  stage.append(preview)
  const number = i => String(i).padStart(2, '0')

  const buttons = groups.map((group, i) => {
    const button = document.createElement('button')
    if (group.video) button.id = 'realidad-virtual'
    button.onclick = () => {
      if (category === i) return
      category = i
      selected = 0
      render()
    }
    tabs.append(button)
    return button
  })

  function render() {
    const group = groups[category]
    buttons.forEach((btn,i) => {
      btn.setAttribute('aria-pressed', category === i)
      btn.innerHTML = t(...groups[i].label) + '<sup>' + number(groups[i].items.length) + '</sup>'
    })
    document.querySelector('.digital-copy').textContent = t(...group.copy)
    stage.querySelector('video')?.pause()
    stage.replaceChildren(preview)
    stage.classList.toggle('demo', !!group.video)
    preview.querySelectorAll('img').forEach(img => img.remove())
    list.replaceChildren()
    if (group.video) {
      const [[name,videoFile,path]] = group.items
      const poster = document.createElement('button')
      poster.className = 'digital-preview'
      poster.innerHTML = '<img class="current" alt=""><span class="digital-action">'+t(...group.action)+play+'</span>'
      poster.querySelector('img').src = import.meta.env.BASE_URL + path
      poster.setAttribute('aria-label', t(...group.action)+' · '+name)
      stage.replaceChildren(poster)
      const control = document.createElement('button')
      control.className = 'current'
      control.innerHTML = '<small>01</small><span>'+name+'</span>'+play
      list.append(control)
      poster.onclick = control.onclick = () => {
        if (stage.querySelector('video')) {
          render()
          stage.querySelector('button').focus({preventScroll:true})
          return
        }
        const video = document.createElement('video')
        video.controls = true
        video.playsInline = true
        video.setAttribute('aria-label', name)
        video.poster = poster.querySelector('img').src
        video.src = import.meta.env.BASE_URL + videoFile
        stage.replaceChildren(video)
        control.textContent = t('Cerrar video','Close video') + ' ×'
        video.focus({preventScroll:true})
        video.play().catch(() => {
          // Browser playback policies may require using the native play button.
          if (video.isConnected && video.error) {
            stage.replaceChildren(poster)
            control.textContent = t('Error al cargar el video · Reintentar','Video failed to load · Retry')
          }
        })
      }
      return
    }
    const entries = group.items.map(([title,url,path],i) => {
      const name = Array.isArray(title) ? t(...title) : title
      const link = document.createElement('a')
      link.href = url
      link.target = '_blank'
      link.rel = 'noopener'
      link.innerHTML = '<small>' + number(i+1) + '</small><span>' + name + '</span>' + arrow
      link.setAttribute('aria-label', name + t(' · Abrir en otra pestaña',' · Open in a new tab'))
      const img = new Image()
      img.loading = 'lazy'
      img.alt = ''
      img.src = import.meta.env.BASE_URL + path
      preview.append(img)
      list.append(link)
      link.onpointerenter = e => { if (e.pointerType === 'mouse') show(i) }
      link.onfocus = () => show(i)
      return {link,img,name}
    })
    function show(i) {
      selected = i
      entries.forEach(({link,img},j) => {
        link.classList.toggle('current', i === j)
        img.classList.toggle('current', i === j)
      })
      const {link,name} = entries[i]
      preview.href = link.href
      preview.setAttribute('aria-label',name + ' · ' + t(...group.action))
      action.innerHTML = t(...group.action) + arrow
    }
    show(selected)
  }
  function examples(key) {
    const indices = key === 'web' ? [2] : key === 'realidad' ? [0,1,3] : []
    if (!indices.length) return ''
    return '<span class="service-examples">' + indices.map(i =>
      '<a href="#interactividad" data-category="'+i+'">'+
      (i === 2 ? t('Ver sitios web','View websites') : t(...groups[i].label))+' ↗</a>'
    ).join('') + '</span>'
  }
  document.querySelector('.services-list').addEventListener('click', event => {
    const link = event.target.closest('[data-category]')
    if (link) buttons[link.dataset.category].click()
  })
  return {render,examples}
}

document.addEventListener("DOMContentLoaded", () => {
  const imageLoader = document.getElementById("imageLoader");
  const panoramicImage = document.getElementById("panoramicImage");
  const hotspotsLayer = document.getElementById("hotspotsLayer");
  const hotspotsLayerClone = document.getElementById("hotspotsLayerClone");
  const hotspotCard = document.getElementById("hotspotCard");
  const hotspotCardTitle = document.getElementById("hotspotCardTitle");
  const hotspotCardDesc = document.getElementById("hotspotCardDesc");
  const btnCloseHotspot = document.getElementById("btnCloseHotspot");

  const roomList = document.getElementById("roomList");
  const roomTitle = document.getElementById("roomTitle");
  const roomDesc = document.getElementById("roomDesc");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const viewerStage = document.getElementById("viewerStage");

  const btnZoomIn = document.getElementById("btnZoomIn");
  const btnZoomOut = document.getElementById("btnZoomOut");
  const btnReset = document.getElementById("btnReset");
  const btnPickSpot = document.getElementById("btnPickSpot");

  let loadedImages = [
    {
      title: "Baño Principal",
      desc: "Vista panorámica del área de baño histórica con tina de época, azulejos verdes y puertas de madera originales.",
      src: "images/bano.jpg",
      hotspots: [
        {
          x: 42.0,
          y: 58.5,
          label: "1",
          title: "Tina de época",
          desc: "Tina histórica conservada en el área de baño original del chalet.",
        },
        {
          x: 68.5,
          y: 45.0,
          label: "2",
          title: "Azulejos y carpintería",
          desc: "Recubrimiento cerámico verde y puertas de madera de la época.",
        },
      ],
    },
    {
      title: "Sala de Exposición y Galerías",
      desc: "Vista panorámica del salón principal con muestras fotográficas, esculturas en pedestales y marcos históricos.",
      src: "images/t_room.jpg",
      hotspots: [
        {
          x: 35.0,
          y: 52.0,
          label: "1",
          title: "Estantería / Vitrina de exhibición",
          desc: "Piezas, fotografías y objetos resguardados en la galería principal.",
        },
        {
          x: 71.5,
          y: 46.7,
          label: "2",
          title: "Estanteria de Jorge Rodriguez ´El Gato´",
          desc: "Muestras del recorrido profesional del cantautor y músico lerdense",
        },
      ],
    },
    {
      title: "Sala de Personajes Ilustres",
      desc: "Vista panorámica con retratos conmemorativos, vitrinas de exhibición y elementos tradicionales del museo.",
      src: "images/dp_room.jpg",
      hotspots: [
        {
          x: 19.8,
          y: 48.7,
          label: "1",
          title: "Retrato de Chava Flores",
        },
      ],
    },
    {
      title: "Sala de la Revolución Mexicana",
      desc: "Vista panorámica con retratos conmemorativos, vitrinas de exhibición y elementos tradicionales del museo.",
      src: "images/rv_room.jpg",
      hotspots: [
        {
          x: 4.5,
          y: 51.5,
          label: "1",
          title: "Estantería",
          desc: "Estantería con muestras de billetes mexicanos antiguos.",
        },
        {
          x: 34.4,
          y: 50.1,
          label: "2",
          title: "Estanteria",
          desc: "Estanteria con ejemplo de maletin médico, medicamentos y jeringas usados durante la Revolución Mexicana",
        },
      ],
    },
    {
      title: "Sala de Rockola",
      desc: "Vista panorámica con retratos conmemorativos, vitrinas de exhibición y elementos tradicionales del museo.",
      src: "images/lb_room.jpg",
      hotspots: [
        {
          x: 66,
          y: 43.6,
          label: "1",
          title: "Discos",
          desc: "Estante con discos de vinilo antiguos.",
        },
      ],
    },
    {
      title: "Sala de Exposiciones",
      desc: "Vista panorámica de la sala de exposiciones, donde se suele mostrar arte como fotografias, pintura, dibujo, etc.",
      src: "images/exp.jpg",
      hotspots: [],
    },
    {
      title: "Baño Principal",
      desc: "Vista panorámica del área de baño histórica con tina de época, azulejos verdes y puertas de madera originales.",
      src: "images/plp.jpg",
      hotspots: [],
    },
  ];

  let currentIndex = 0;
  let scale = 1;
  let posX = 0;
  let isDragging = false;
  let hasDragged = false;
  let pickMode = false;
  let startX = 0;
  let imgWidth = 0;
  let imgHeight = 0;

  // Clon para el bucle infinito
  let cloneImage = panoramicImage.cloneNode(true);
  cloneImage.id = "panoramicImageClone";
  panoramicImage.parentNode.insertBefore(cloneImage, hotspotsLayer);

  function closeHotspotCard() {
    if (hotspotCard) hotspotCard.hidden = true;
    document
      .querySelectorAll(".hotspot-pin.active")
      .forEach((pin) => pin.classList.remove("active"));
  }

  function openHotspotCard(spot, pinIndex) {
    if (!hotspotCard) return;
    closeHotspotCard();
    hotspotCardTitle.textContent = spot.title;
    hotspotCardDesc.textContent = spot.desc;
    hotspotCard.hidden = false;

    document
      .querySelectorAll(`.hotspot-pin[data-spot-index="${pinIndex}"]`)
      .forEach((pin) => pin.classList.add("active"));
  }

  function syncHotspotSizes() {
    if (!imgWidth || !imgHeight) return;
    [hotspotsLayer, hotspotsLayerClone].forEach((layer) => {
      if (!layer) return;
      layer.style.width = `${imgWidth}px`;
      layer.style.height = `${imgHeight}px`;
    });
  }

  function renderHotspots(hotspots = []) {
    closeHotspotCard();
    if (!hotspotsLayer || !hotspotsLayerClone) return;

    hotspotsLayer.innerHTML = "";
    hotspotsLayerClone.innerHTML = "";
    syncHotspotSizes();

    hotspots.forEach((spot, idx) => {
      const createPin = () => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hotspot-pin";
        btn.dataset.spotIndex = idx;
        btn.style.left = `${spot.x}%`;
        btn.style.top = `${spot.y}%`;
        btn.textContent = spot.label ?? idx + 1;
        btn.title = spot.title;
        btn.setAttribute("aria-label", spot.title);

        btn.addEventListener("mousedown", (e) => e.stopPropagation());
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          openHotspotCard(spot, idx);
        });

        return btn;
      };

      hotspotsLayer.appendChild(createPin());
      hotspotsLayerClone.appendChild(createPin());
    });

    updateTransform();
  }

  function renderRoomList() {
    roomList.innerHTML = "";
    loadedImages.forEach((room, index) => {
      const li = document.createElement("li");
      li.innerHTML = `📍 <span>${room.title}</span>`;
      li.dataset.index = index;
      li.addEventListener("click", () => showImage(index));
      roomList.appendChild(li);
    });
  }

  function updateTransform() {
    if (!imgWidth) {
      imgWidth = panoramicImage.clientWidth;
      imgHeight = panoramicImage.clientHeight;
      syncHotspotSizes();
    }

    const scaledWidth = imgWidth * scale;

    if (scaledWidth > 0) {
      posX = (((posX % scaledWidth) + scaledWidth) % scaledWidth) - scaledWidth;
    }

    // Truco anti-línea: restamos 1 píxel exacto de solapamiento para fundir la costura
    const overlap = 1;
    const imgTransform = `translate3d(${posX}px, 0, 0) scale(${scale})`;
    const cloneTransform = `translate3d(${posX + scaledWidth - overlap}px, 0, 0) scale(${scale})`;

    panoramicImage.style.transform = imgTransform;
    cloneImage.style.transform = cloneTransform;

    if (hotspotsLayer && hotspotsLayerClone) {
      hotspotsLayer.style.transform = imgTransform;
      hotspotsLayerClone.style.transform = cloneTransform;

      const invScale = (1 / scale).toFixed(3);
      document
        .querySelectorAll(".hotspot-pin")
        .forEach((pin) => pin.style.setProperty("--pin-scale", invScale));
    }
  }

  function resetTransform() {
    scale = 1;
    posX = 0;
    updateTransform();
  }

  function showImage(index) {
    if (index < 0 || index >= loadedImages.length) return;
    currentIndex = index;

    const currentData = loadedImages[currentIndex];
    roomTitle.textContent = currentData.title;
    roomDesc.textContent = currentData.desc;

    panoramicImage.onload = () => {
      imgWidth = panoramicImage.clientWidth;
      imgHeight = panoramicImage.clientHeight;
      resetTransform();
      renderHotspots(currentData.hotspots || []);
    };

    panoramicImage.src = currentData.src;
    cloneImage.src = currentData.src;

    updateActiveListItem();
  }

  function updateActiveListItem() {
    const items = roomList.querySelectorAll("li");
    items.forEach((item, idx) => {
      if (idx === currentIndex) item.classList.add("active");
      else item.classList.remove("active");
    });
  }

  imageLoader.addEventListener("change", (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const cleanName = file.name.replace(/\.[^/.]+$/, "");
        loadedImages.push({
          title: cleanName,
          desc: `Vista panorámica de la zona: ${cleanName}.`,
          src: event.target.result,
          hotspots: [],
        });
        renderRoomList();
        showImage(loadedImages.length - 1);
      };
      reader.readAsDataURL(file);
    });
  });

  btnPrev.addEventListener("click", () => {
    if (loadedImages.length === 0) return;
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) prevIndex = loadedImages.length - 1;
    showImage(prevIndex);
  });

  btnNext.addEventListener("click", () => {
    if (loadedImages.length === 0) return;
    let nextIndex = currentIndex + 1;
    if (nextIndex >= loadedImages.length) nextIndex = 0;
    showImage(nextIndex);
  });

  if (btnPickSpot) {
    btnPickSpot.addEventListener("mousedown", (e) => e.stopPropagation());
    btnPickSpot.addEventListener("click", (e) => {
      e.stopPropagation();
      pickMode = !pickMode;
      btnPickSpot.classList.toggle("active-mode", pickMode);

      if (hotspotCard) {
        if (pickMode) {
          hotspotCardTitle.textContent = "Modo coordenadas activo";
          hotspotCardDesc.textContent =
            "Haz clic sobre una estantería o pieza para obtener su posición X y Y.";
          hotspotCard.hidden = false;
        } else {
          closeHotspotCard();
        }
      }
    });
  }

  if (btnCloseHotspot) {
    btnCloseHotspot.addEventListener("click", closeHotspotCard);
  }

  if (hotspotCard) {
    hotspotCard.addEventListener("mousedown", (e) => e.stopPropagation());
    hotspotCard.addEventListener("click", (e) => e.stopPropagation());
  }

  viewerStage.addEventListener("mousedown", (e) => {
    if (loadedImages.length === 0) return;
    isDragging = true;
    hasDragged = false;
    startX = e.clientX - posX;
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    if (Math.abs(e.clientX - (startX + posX)) > 4) {
      hasDragged = true;
    }
    posX = e.clientX - startX;
    updateTransform();
  });

  window.addEventListener("mouseup", () => {
    isDragging = false;
  });

  // Con 📍 activo, clic sin arrastrar muestra y copia el objeto { x, y }
  [panoramicImage, cloneImage].forEach((imgEl) => {
    imgEl.addEventListener("click", (e) => {
      if (!pickMode || hasDragged) return;
      e.stopPropagation();

      const rect = imgEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = Number(
        Math.min(
          100,
          Math.max(0, ((e.clientX - rect.left) / rect.width) * 100),
        ).toFixed(1),
      );
      const y = Number(
        Math.min(
          100,
          Math.max(0, ((e.clientY - rect.top) / rect.height) * 100),
        ).toFixed(1),
      );

      const snippet = `{ x: ${x}, y: ${y}, label: "+", title: "Nueva etiqueta", desc: "Descripción aquí." },`;
      console.log("Coordenada generada:", snippet);

      if (hotspotCard) {
        hotspotCardTitle.textContent = `Coordenadas: X ${x}% · Y ${y}%`;
        hotspotCardDesc.textContent = snippet;
        hotspotCard.hidden = false;
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(snippet).catch(() => {});
      }
    });
  });

  viewerStage.addEventListener(
    "wheel",
    (e) => {
      if (loadedImages.length === 0) return;
      e.preventDefault();
      scale =
        e.deltaY < 0 ? Math.min(scale + 0.15, 2.5) : Math.max(scale - 0.15, 1);
      updateTransform();
    },
    { passive: false },
  );

  btnZoomIn.addEventListener("click", () => {
    scale = Math.min(scale + 0.25, 2.5);
    updateTransform();
  });
  btnZoomOut.addEventListener("click", () => {
    scale = Math.max(scale - 0.25, 1);
    updateTransform();
  });
  btnReset.addEventListener("click", resetTransform);

  window.addEventListener("resize", () => {
    imgWidth = panoramicImage.clientWidth;
    imgHeight = panoramicImage.clientHeight;
    syncHotspotSizes();
    updateTransform();
  });

  renderRoomList();
  showImage(0);
});

export class PokemonCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.isDragging = false;
    this.offsetX = 0;
    this.offsetY = 0;
    this.originalTop = "0px";
    this.originalLeft = "0px";
    this.currentImage = null;
    this.previousImage = null;
    
    // Referencia a los manejadores de eventos para poder eliminarlos después
    this.mouseMoveHandler = this.handleMouseMove.bind(this);
    this.mouseUpHandler = this.handleMouseUp.bind(this);
  }

  static get observedAttributes() {
    return ['image', 'top', 'left', 'size', 'max-size', 'mobile-size'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      if (name === 'image') {
      
        this.previousImage = oldValue;
        this.currentImage = newValue;
        this.performSmoothTransition();
      } else {
        this.updateComponent();
      }
    }
  }

  performSmoothTransition() {
  
    if (!this.shadowRoot.querySelector('.pokemon-image')) {
      this.updateComponent();
      return;
    }

    if (!this.shadowRoot.querySelector('.pokemon-container')) {
      const currentImg = this.shadowRoot.querySelector('.pokemon-image');
      const container = document.createElement('div');
      container.className = 'pokemon-container';
      
    
      if (currentImg && currentImg.parentNode) {
        const imgParent = currentImg.parentNode;
        container.appendChild(currentImg);
        imgParent.appendChild(container);
      } else {
        this.updateComponent();
        return;
      }
    }

    // Obtener el contenedor y la imagen actual
    const container = this.shadowRoot.querySelector('.pokemon-container');
    const currentImg = this.shadowRoot.querySelector('.pokemon-image');
    
    if (!container || !currentImg) {
      this.updateComponent();
      return;
    }

    // Crear la nueva imagen con estilo inicial (invisible)
    const newImg = document.createElement('img');
    newImg.src = this.currentImage;
    newImg.alt = "pokemon";
    newImg.className = "pokemon-image new-image";
    newImg.style.opacity = "0";
    newImg.style.transform = "scale(0.95)";
    
    // Aplicar todos los estilos de la imagen actual a la nueva
    newImg.style.width = currentImg.style.width;
    newImg.style.maxWidth = currentImg.style.maxWidth;
    newImg.style.position = "absolute";
    newImg.style.top = currentImg.style.top || this.originalTop;
    newImg.style.left = currentImg.style.left || this.originalLeft;
    newImg.style.zIndex = "9998"; // Debajo de la imagen actual durante la transición
    newImg.style.transition = "all 1s ease";
    
    // Agregar la nueva imagen al contenedor
    container.appendChild(newImg);
    
  
    requestAnimationFrame(() => {
     
      currentImg.style.opacity = "0";
      currentImg.style.transform = "scale(1.05)";
      
   
      setTimeout(() => {
        newImg.style.opacity = "1";
        newImg.style.transform = "scale(1)";
        newImg.style.zIndex = "9999"; 
        
      
        setTimeout(() => {
          if (currentImg.parentNode) {
            currentImg.parentNode.removeChild(currentImg);
          }
        
          this.updateComponent();
        }, 800); 
      }, 200);
    });
  }

  connectedCallback() {
    this.updateComponent();
    this.setupEventListeners();
  }

  updateComponent() {
    const image = this.getAttribute('image') || this.currentImage;
    this.currentImage = image;
    this.originalTop = this.getAttribute('top') || "0px";
    this.originalLeft = this.getAttribute('left') || "0px";
    const size = this.getAttribute('size') || "auto";
    const maxSize = this.getAttribute('max-size') || "450px";
    const mobileSize = this.getAttribute('mobile-size') || "80%";

    this.shadowRoot.innerHTML = `
      <style>
        .pokemon-container {
          position: relative;
          width: 100%;
          height: 100%;
        }
        
        .pokemon-image {
          width: ${size};
          max-width: ${maxSize};
          height: auto;
          position: absolute;
          top: ${this.originalTop};
          left: ${this.originalLeft};
          z-index: 9999;
          cursor: grab;
          user-select: none;
          transition: all 0.8s cubic-bezier(0.25, 1, 0.5, 1); /* Transición más suave */
          transform-origin: center center;
          animation: floatPokemon 6s ease-in-out infinite;
          filter: drop-shadow(0 10px 15px rgba(0, 0, 0, 0.3)); /* Sombra para efecto 3D */
          opacity: 1;
          will-change: transform, opacity; /* Optimización de rendimiento */
        }

        @keyframes floatPokemon {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(1deg); }
        }

        /* Estilos responsivos mejorados para Pokémon grandes */
        @media (max-width: 768px) {
          .pokemon-image {
            width: ${mobileSize};
            position: relative;
            top: 0;
            left: 0;
            max-width: 100%;
            transform: scale(1.2); /* Aumentar tamaño en móvil */
          }
        }
        
        /* Escalar para pantallas extra pequeñas */
        @media (max-width: 480px) {
          .pokemon-image {
            transform: scale(1); /* Reducir para pantallas muy pequeñas */
          }
        }
      </style>
      <div class="pokemon-container">
        <img src="${image}" alt="pokemon" class="pokemon-image">
      </div>
    `;
  }

  setupEventListeners() {
    const img = this.shadowRoot.querySelector(".pokemon-image");
    if (!img) return;


    img.addEventListener("mousedown", this.handleMouseDown.bind(this));

    window.addEventListener("mousemove", this.mouseMoveHandler);
    window.addEventListener("mouseup", this.mouseUpHandler);
  }

  handleMouseDown(e) {
    if (window.innerWidth > 768) { // Solo permitir drag en pantallas grandes
      this.isDragging = true;
      const img = this.shadowRoot.querySelector(".pokemon-image");
      this.offsetX = e.clientX - img.getBoundingClientRect().left;
      this.offsetY = e.clientY - img.getBoundingClientRect().top;
      img.style.cursor = "grabbing";
      img.style.animation = "none"; 
    }
  }

  handleMouseMove(e) {
    if (this.isDragging) {
      const img = this.shadowRoot.querySelector(".pokemon-image");
      if (img) {
        img.style.transition = "none"; 
        img.style.left = `${e.clientX - this.offsetX}px`;
        img.style.top = `${e.clientY - this.offsetY}px`;
      }
    }
  }

  handleMouseUp() {
    if (this.isDragging) {
      const img = this.shadowRoot.querySelector(".pokemon-image");
      if (img) {
        this.isDragging = false;
        img.style.cursor = "grab";
        img.style.transition = "top 0.5s ease, left 0.5s ease";
        img.style.top = this.originalTop;
        img.style.left = this.originalLeft;
        
  
        setTimeout(() => {
          img.style.animation = "floatPokemon 6s ease-in-out infinite";
        }, 500);
      }
    }
  }

  disconnectedCallback() {
    window.removeEventListener("mousemove", this.mouseMoveHandler);
    window.removeEventListener("mouseup", this.mouseUpHandler);
  }
}

customElements.define("pokemon-card", PokemonCard);
const posters = document.querySelectorAll('.poster-link');

function updateVisiblePosters(swiper) {
  const first = swiper.activeIndex + 1;
  const last = Math.min(swiper.activeIndex + Number(swiper.params.slidesPerView), posters.length);

  posters.forEach((poster, index) => {
    poster.tabIndex = index >= first - 1 && index < last ? 0 : -1;
  });
}

const eventSlider = new Swiper('.event-slider', {
  slidesPerView: 1,
  slidesPerGroup: 2,
  spaceBetween: 24,
  speed: 400,
  rewind: true,
  breakpoints: {
    768: { slidesPerView: 2, spaceBetween: 24 },
    1100: { slidesPerView: 3, spaceBetween: 28 }
  },
  navigation: {
    prevEl: '.slider-prev',
    nextEl: '.slider-next'
  },
  pagination: {
    el: '.swiper-pagination',
    clickable: true,
    renderBullet(index, className) {
      return `<button class="${className}" aria-label="Позиція ${index + 1}"></button>`;
    }
  },
  a11y: {
    prevSlideMessage: 'Попередня картка',
    nextSlideMessage: 'Наступна картка',
    paginationBulletMessage: 'Перейти до позиції {{index}}',
    slideLabelMessage: 'Картка {{index}} із {{slidesLength}}',
    itemRoleDescriptionMessage: 'картка фільму',
    scrollOnFocus: false
  },
  on: {
    init: updateVisiblePosters,
    slideChange: updateVisiblePosters,
    resize: updateVisiblePosters
  }
});

const lightbox = GLightbox({
  selector: '.poster-link',
  skin: 'afisha',
  zoomable: false,
  draggable: false,
  moreLength: 0,
  openEffect: 'fade',
  closeEffect: 'fade'
});

let savedIndex = 0;
let opener = null;

posters.forEach((poster) => {
  poster.addEventListener('click', () => {
    savedIndex = eventSlider.activeIndex;
    opener = poster;
  }, { capture: true });
});

lightbox.on('slide_after_load', ({ slideNode }) => {
  const image = slideNode.querySelector('img');
  if (image) image.classList.add('modal-poster');
  lightbox.resize();
});

lightbox.on('open', () => {
  const closeButton = document.querySelector('.gclose');
  closeButton.setAttribute('aria-label', 'Закрити постер');
  closeButton.querySelector('svg').classList.add('modal-close-icon');

  const arrows = [
    { modal: '.gprev', source: '.slider-prev', position: 'modal-prev', label: 'Попередній постер' },
    { modal: '.gnext', source: '.slider-next', position: 'modal-next', label: 'Наступний постер' }
  ];

  arrows.forEach(({ modal, source, position, label }) => {
    const button = document.querySelector(modal);
    const icon = document.querySelector(source).querySelector('svg');
    button.classList.add('slider-button', 'modal-arrow', position);
    button.replaceChildren(icon.cloneNode(true));
    button.setAttribute('aria-label', label);
  });
});

lightbox.on('close', () => {
  if (eventSlider.activeIndex !== savedIndex) {
    eventSlider.slideTo(savedIndex, 0);
  }
  if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
});

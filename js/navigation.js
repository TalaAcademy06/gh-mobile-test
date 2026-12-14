"use strict";

const ghPagePositions = new Map();
const ghOriginalShowPage = showPage;

showPage = function(page) {
  const carousel = content.querySelector(".categories");

  ghPagePositions.set(currentPage, {
    vertical: content.scrollTop,
    horizontal: carousel ? carousel.scrollLeft : 0
  });

  ghOriginalShowPage(page);

  const position = ghPagePositions.get(page);

  if (position) {
    content.scrollTop = position.vertical;

    const nextCarousel =
      content.querySelector(".categories");

    if (nextCarousel) {
      nextCarousel.scrollLeft = position.horizontal;
    }
  }
};

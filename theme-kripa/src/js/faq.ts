document.addEventListener("astro:page-load", () => {
  const allDetails = document.querySelectorAll<HTMLDetailsElement>("section details");

  allDetails.forEach((detail) => {
    detail.addEventListener("toggle", () => {
      if (!detail.open) return;
      // Close sibling details elements
      const parent = detail.parentElement;
      if (!parent) return;
      parent.querySelectorAll<HTMLDetailsElement>("details").forEach((sibling) => {
        if (sibling !== detail && sibling.open) {
          sibling.open = false;
        }
      });
    });
  });
});

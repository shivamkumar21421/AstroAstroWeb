let count = 0;

export function lockScroll() {
  count++;
  document.documentElement.classList.add("no-scroll");
  document.body.classList.add("no-scroll");
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
}

export function unlockScroll() {
  count = Math.max(0, count - 1);

  if (count === 0) {
    document.documentElement.classList.remove("no-scroll");
    document.body.classList.remove("no-scroll");
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }
}

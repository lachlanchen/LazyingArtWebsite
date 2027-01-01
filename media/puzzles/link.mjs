// Only the published address is shared. Keep answers, URL parameters and fragments local.
const widget = document.querySelector('.puzzle-link');
const canonical = document.querySelector('link[rel="canonical"]')?.href;
if (widget && canonical) {
  const button = widget.querySelector('button');
  const status = widget.querySelector('[role="status"]');
  const field = widget.querySelector('input');
  button.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(canonical);
      field.hidden = true;
      status.textContent = button.dataset.success;
      status.scrollIntoView({block:'nearest'});
    } catch {
      status.textContent = button.dataset.manual;
      field.value = canonical;
      field.hidden = false;
      field.focus({preventScroll:true});
      field.select();
      field.scrollIntoView({block:'nearest'});
    }
  });
  widget.hidden = false;
}

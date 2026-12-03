export function acceptsShortcut(event: KeyboardEvent) {
  const target = event.target;
  return (
    !event.repeat &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !(
      target instanceof HTMLElement &&
      (target.isContentEditable || target.closest("input,textarea,select"))
    )
  );
}

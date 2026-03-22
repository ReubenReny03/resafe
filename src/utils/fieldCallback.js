// Module-level callback used to pass a custom field back from AddCustomFieldScreen
// to whichever screen opened it. Avoids the navigation.navigate() "new screen" bug.

let _pending = null;

export function registerFieldCallback(cb) {
  _pending = cb;
}

export function consumeFieldCallback() {
  const cb = _pending;
  _pending = null;
  return cb;
}

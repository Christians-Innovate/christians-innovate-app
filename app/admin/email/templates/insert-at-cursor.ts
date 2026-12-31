/** Puts text where the cursor is in a field, and returns the new value. */
export function insertAtCursor(fieldId: string, value: string, text: string) {
  const field = document.getElementById(fieldId) as HTMLInputElement | HTMLTextAreaElement | null
  const start = field?.selectionStart ?? value.length
  const end = field?.selectionEnd ?? value.length
  setTimeout(() => {
    field?.focus()
    field?.setSelectionRange(start + text.length, start + text.length)
  }, 0)
  return value.slice(0, start) + text + value.slice(end)
}

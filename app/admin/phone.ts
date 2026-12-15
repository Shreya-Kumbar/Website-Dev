export function shopPhone(input: string) {
  const match = input.replace(/[\s-]/g, "").match(/^(?:\+?91)?([0-9]{10})$/);
  return match ? "+91" + match[1] : null;
}

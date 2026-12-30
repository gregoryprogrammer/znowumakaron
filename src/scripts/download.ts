export function downloadJson(filename: string, value: unknown) {
  const data = JSON.stringify(value, null, 2) + '\n';
  const file = new Blob([data], { type: 'application/json;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

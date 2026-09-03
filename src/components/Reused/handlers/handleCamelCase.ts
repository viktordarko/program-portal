export const handleCamelCase = (text: string): string => {
  return text
    .replaceAll(/(?:^\w|[A-Z]|\b\w)/gu, function (word, index) {
      return index === 0 ? word.toLowerCase() : word.toUpperCase();
    })
    .replaceAll(/\s+/gu, "");
};

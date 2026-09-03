interface ObjectWithName {
  name: string;
}

export const handleSortWithoutThe = (a: ObjectWithName, b: ObjectWithName) => {
  const [nameA = "", nameB = ""] = [a?.name, b?.name].map((name) =>
    name?.toLowerCase().startsWith("the ") ? name.slice(4) : name,
  );
  return nameA.localeCompare(nameB) || 0;
};

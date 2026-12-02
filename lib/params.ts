export async function readParam(
  params: Promise<Record<string, string | string[] | undefined>> | Record<string, string | string[] | undefined>,
) {
  const resolved = await params;
  return (key: string) => {
    const value = resolved[key];
    return Array.isArray(value) ? value[0] : value;
  };
}

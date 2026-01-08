export const generateHash = async (data: string): Promise<string> => {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const createLogString = (
  id: string,
  timestamp: Date,
  sensorId: string,
  temp: number,
  prevHash: string
): string => {
  return `${id}|${timestamp.toISOString()}|${sensorId}|${temp.toFixed(2)}|${prevHash}`;
};

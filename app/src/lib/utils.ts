export const shortenWalletAddress = (address: string): string => {
  if (address.length < 12) {
    throw new Error("Address is too short to shorten.");
  }

  const firstPart = address.substring(0, 4);
  const lastPart = address.substring(address.length - 4);

  return `${firstPart}..${lastPart}`;
}

export const waitForTwoSeconds = (callback: () => void) => {
  setTimeout(() => {
    callback();
  }, 2000);
}
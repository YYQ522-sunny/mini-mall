export async function simulatePayment(): Promise<{ success: boolean }> {
  const delay = Math.random() * 1000 + 500;
  await new Promise((resolve) => setTimeout(resolve, delay));
  const success = Math.random() < 0.9;
  return { success };
}

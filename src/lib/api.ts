const API_BASE_URL = "https://ecommerce.routemisr.com/api/v1";

export type ApiEnvelope<T> = {
  data?: T;
  results?: number;
  message?: string;
  status?: string;
};

export async function getPublicResource<T>(path: string): Promise<ApiEnvelope<T> | null> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate: 3600 },
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      console.error(`FreshCart API ${path} returned ${response.status}`);
      return null;
    }

    return (await response.json()) as ApiEnvelope<T>;
  } catch (error) {
    console.error(`FreshCart API request failed for ${path}`, error);
    return null;
  }
}

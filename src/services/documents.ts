export const documentsService = {
  async getAll(status: string = 'ACTIVE'): Promise<any[]> {
    const response = await fetch(`/api/documents?status=${status}`);
    if (!response.ok) {
      throw new Error("Failed to fetch documents");
    }
    return response.json();
  },

  async getById(id: string): Promise<any> {
    const response = await fetch(`/api/documents/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch document ${id}`);
    }
    return response.json();
  },

  async create(data: any): Promise<any> {
    const response = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error("Failed to create document");
    }
    return response.json();
  },

  async createNewVersion(id: string, data: any): Promise<any> {
    const response = await fetch(`/api/documents/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error("Failed to upload new document version");
    }
    return response.json();
  },

  async archive(id: string): Promise<any> {
    const response = await fetch(`/api/documents/${id}`, {
      method: "DELETE"
    });
    if (!response.ok) {
      throw new Error("Failed to archive document");
    }
    return response.json();
  }
};

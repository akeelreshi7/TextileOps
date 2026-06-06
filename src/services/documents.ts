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
  },

  // ─── Direct Multipart Upload (Server Bypasses CORS) ─────────────
  /**
   * Upload file via Next.js API using multipart/form-data.
   * This avoids Cloudflare R2 CORS issues because the server performs the upload.
   *
   * @param file - File object from input or drag-drop
   * @param metadata - Additional metadata (type, visibility, projectId, etc.)
   * @returns The created document record
   */
  async upload(
    file: File,
    metadata: {
      type?: string;
      visibility?: string;
      sampleId?: string;
      projectId?: string;
      approvalId?: string;
      revisionId?: string;
      vendorId?: string;
      taskId?: string;
    } = {}
  ): Promise<any> {
    const headers: Record<string, string> = {
      "X-File-Name": file.name,
      "X-File-Type": file.type,
      "X-File-Size": file.size.toString(),
    };

    // Append metadata to headers
    Object.entries(metadata).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        headers[`X-Meta-${key}`] = value as string;
      }
    });

    const response = await fetch("/api/upload/direct", {
      method: "POST",
      headers,
      body: file,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || "Failed to upload file");
    }

    return response.json();
  },

  // ─── Signed Download URL ────────────────────────────────────────
  /**
   * Get a temporary signed download URL for a document.
   * URL expires after 15 minutes.
   *
   * @returns { url, expiresIn, filename, mimeType, sizeBytes }
   */
  async getDownloadUrl(id: string): Promise<{
    url: string;
    expiresIn: number;
    filename: string;
    mimeType: string;
    sizeBytes: number;
  }> {
    const response = await fetch(`/api/documents/${id}/download`);
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "Failed to get download URL");
    }
    return response.json();
  },

  // ─── Change Visibility ──────────────────────────────────────────
  /**
   * Change document visibility level.
   *
   * @param visibility - "INTERNAL" | "CLIENT_VISIBLE" | "VENDOR_VISIBLE"
   */
  async changeVisibility(
    id: string,
    visibility: "INTERNAL" | "CLIENT_VISIBLE" | "VENDOR_VISIBLE"
  ): Promise<any> {
    const response = await fetch(`/api/documents/${id}/visibility`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visibility }),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "Failed to change visibility");
    }
    return response.json();
  },
};

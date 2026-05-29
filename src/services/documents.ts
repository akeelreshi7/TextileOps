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

  // ─── R2 Upload (Presigned Flow) ─────────────────────────────────
  /**
   * Full upload flow:
   * 1. Request presigned URL from /api/upload
   * 2. Upload file directly to R2 via presigned URL
   * 3. Confirm upload via /api/upload/confirm to create DB record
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
    } = {}
  ): Promise<any> {
    // Step 1: Get presigned upload URL
    const presignResponse = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        sizeBytes: file.size,
      }),
    });

    if (!presignResponse.ok) {
      const err = await presignResponse.json();
      throw new Error(err.error || "Failed to get upload URL");
    }

    const { uploadUrl, r2Key, bucket } = await presignResponse.json();

    // Step 2: Upload directly to R2 via presigned URL
    const uploadResponse = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });

    if (!uploadResponse.ok) {
      throw new Error("Failed to upload file to storage");
    }

    // Step 3: Confirm upload and create DB record
    const confirmResponse = await fetch("/api/upload/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        r2Key,
        filename: file.name,
        contentType: file.type,
        sizeBytes: file.size,
        ...metadata,
      }),
    });

    if (!confirmResponse.ok) {
      const err = await confirmResponse.json();
      throw new Error(err.error || "Failed to confirm upload");
    }

    return confirmResponse.json();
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
